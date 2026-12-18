package nexo;
import java.security.Principal;
import java.util.Map;
import com.fasterxml.jackson.databind.JsonNode;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.provisioning.InMemoryUserDetailsManager;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;

@SpringBootApplication
@RestController
public class Nexo {
    private final org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder encoder = new org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder();
    public static void main(String[] args) { SpringApplication.run(Nexo.class,args); }

    @Bean
    InMemoryUserDetailsManager users() {
        var manager = new InMemoryUserDetailsManager(
            User.withUsername("david").password("{bcrypt}"+encoder.encode(System.getenv("ADMIN_PASS"))).roles("ADMIN").build(),
            User.withUsername("consulta").password("{bcrypt}"+encoder.encode(System.getenv("VIEW_PASS"))).roles("VIEW").build());
        String tech = System.getenv("TECH_PASS");
        if (tech != null && !tech.isBlank()) manager.createUser(User.withUsername("tecnico").password("{bcrypt}"+encoder.encode(tech)).roles("TECH").build());
        return manager;
    }

    private final JdbcTemplate db;
    public Nexo(JdbcTemplate db) { this.db=db; }

    @GetMapping("/api/data")
    public Map<String,Object> read(Principal user, CsrfToken token) {
        var row=db.queryForMap("select revision, contenido::text as payload from registro where id=1");
        row.put("token",token.getToken());
        row.put("editor",canEdit(user));
        row.put("role",hasRole(user,"ADMIN")?"ADMIN":hasRole(user,"TECH")?"TECH":"VIEW");
        return row;
    }

    private boolean hasRole(Principal user, String role) {
        return user instanceof org.springframework.security.core.Authentication auth &&
            auth.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals("ROLE_"+role));
    }
    private boolean canEdit(Principal user) { return hasRole(user,"ADMIN") || hasRole(user,"TECH"); }
    private void audit(Principal user, String operation, String result) {
        db.update("insert into auditoria(usuario,operacion,resultado) values (?,?,?)",user.getName(),operation,result);
    }
    @GetMapping("/api/audit")
    public java.util.List<Map<String,Object>> auditLog(Principal user) {
        if (!hasRole(user,"ADMIN")) throw new ResponseStatusException(HttpStatus.FORBIDDEN);
        return db.queryForList("select id,fecha,usuario,operacion,resultado from auditoria order by id desc limit 200");
    }

    @GetMapping("/api/health")
    public Map<String,Object> health(Principal user) {
        if (!hasRole(user,"ADMIN")) throw new ResponseStatusException(HttpStatus.FORBIDDEN);
        long start=System.nanoTime();
        try {
            db.queryForObject("select 1",Integer.class);
            return Map.of("server","UP","database","UP","databaseMs",(System.nanoTime()-start)/1000000);
        } catch (org.springframework.dao.DataAccessException ex) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE,"Database unavailable");
        }
    }

    @GetMapping("/api/users")
    public java.util.List<Map<String,String>> userList(Principal user) {
        if (!hasRole(user,"ADMIN")) throw new ResponseStatusException(HttpStatus.FORBIDDEN);
        var list=new java.util.ArrayList<Map<String,String>>();
        list.add(Map.of("username","david","role","ADMIN"));
        list.add(Map.of("username","consulta","role","VIEW"));
        if (System.getenv("TECH_PASS")!=null && !System.getenv("TECH_PASS").isBlank())
            list.add(Map.of("username","tecnico","role","TECH"));
        return list;
    }

    record Change(int revision, JsonNode data) {}
    @PutMapping("/api/data")
    public Map<String,Integer> write(@RequestBody Change body, Principal user) {
        if (!canEdit(user)) { audit(user,"UPDATE_DATA","DENIED"); throw new ResponseStatusException(HttpStatus.FORBIDDEN); }
        var data=body.data();
        if (data==null || !data.path("guides").isArray() || !data.path("assets").isArray() || !data.path("clients").isArray() || !data.path("tickets").isArray())
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
        if (hasRole(user,"TECH")) {
            var current=db.queryForMap("select revision, contenido::text as payload from registro where id=1");
            if (((Number)current.get("revision")).intValue()!=body.revision()) {
                audit(user,"UPDATE_DATA","CONFLICT"); throw new ResponseStatusException(HttpStatus.CONFLICT);
            }
            if (body.revision()==0) {
                audit(user,"UPDATE_DATA","DENIED"); throw new ResponseStatusException(HttpStatus.FORBIDDEN,"Administrator must initialize data");
            }
            try {
                var old=new com.fasterxml.jackson.databind.ObjectMapper().readTree((String)current.get("payload"));
                var before=old.deepCopy();
                var after=data.deepCopy();
                if (!(before instanceof com.fasterxml.jackson.databind.node.ObjectNode b) || !(after instanceof com.fasterxml.jackson.databind.node.ObjectNode a))
                    throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
                b.remove(java.util.List.of("tickets","assets"));
                a.remove(java.util.List.of("tickets","assets"));
                if (!b.equals(a)) {
                    audit(user,"UPDATE_DATA","DENIED"); throw new ResponseStatusException(HttpStatus.FORBIDDEN,"Protected data");
                }
            } catch (com.fasterxml.jackson.core.JsonProcessingException ex) {
                throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR);
            }
        }
        int n=db.update("update registro set contenido=cast(? as jsonb), revision=revision+1 where id=1 and revision=?",
                        data.toString(),body.revision());
        if(n==0) { audit(user,"UPDATE_DATA","CONFLICT"); throw new ResponseStatusException(HttpStatus.CONFLICT); }
        audit(user,"UPDATE_DATA","SUCCESS");
        return Map.of("revision",body.revision()+1);
    }
}
