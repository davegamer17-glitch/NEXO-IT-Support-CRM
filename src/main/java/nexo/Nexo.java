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
        return new InMemoryUserDetailsManager(
            User.withUsername("david").password("{bcrypt}"+encoder.encode(System.getenv("ADMIN_PASS"))).roles("ADMIN").build(),
            User.withUsername("consulta").password("{bcrypt}"+encoder.encode(System.getenv("VIEW_PASS"))).roles("VIEW").build());
    }

    private final JdbcTemplate db;
    public Nexo(JdbcTemplate db) { this.db=db; }

    @GetMapping("/api/data")
    public Map<String,Object> read(Principal user, CsrfToken token) {
        var row=db.queryForMap("select revision, contenido::text as payload from registro where id=1");
        row.put("token",token.getToken());
        row.put("editor",user.getName().equals("david"));
        return row;
    }

    record Change(int revision, JsonNode data) {}
    @PutMapping("/api/data")
    public Map<String,Integer> write(@RequestBody Change body, Principal user) {
        if (!user.getName().equals("david")) throw new ResponseStatusException(HttpStatus.FORBIDDEN);
        var data=body.data();
        if (data==null || !data.path("guides").isArray() || !data.path("assets").isArray() || !data.path("clients").isArray() || !data.path("tickets").isArray())
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
        int n=db.update("update registro set contenido=cast(? as jsonb), revision=revision+1 where id=1 and revision=?",
                        data.toString(),body.revision());
        if(n==0) throw new ResponseStatusException(HttpStatus.CONFLICT);
        return Map.of("revision",body.revision()+1);
    }
}
