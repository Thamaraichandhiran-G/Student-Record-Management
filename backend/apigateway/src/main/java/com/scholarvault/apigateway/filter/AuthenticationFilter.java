package com.scholarvault.apigateway.filter;

import com.scholarvault.apigateway.utils.JwtUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.cloud.gateway.filter.GatewayFilter;
import org.springframework.cloud.gateway.filter.factory.AbstractGatewayFilterFactory;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.server.reactive.ServerHttpRequest;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ResponseStatusException;

@Component
public class AuthenticationFilter extends AbstractGatewayFilterFactory<AuthenticationFilter.Config> {

    @Autowired
    private RouteValidator validator;

    @Autowired
    private JwtUtils jwtUtils;

    public AuthenticationFilter() {
        super(Config.class);
    }

    @Override
    public GatewayFilter apply(Config config) {
        return ((exchange, chain) -> {
            ServerHttpRequest request = exchange.getRequest();
            if (validator.isSecured.test(request)) {
                // header contains token or not
                if (!request.getHeaders().containsKey(HttpHeaders.AUTHORIZATION)) {
                    throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Missing authorization header");
                }

                String authHeader = request.getHeaders().getFirst(HttpHeaders.AUTHORIZATION);
                if (authHeader != null && authHeader.startsWith("Bearer ")) {
                    authHeader = authHeader.substring(7);
                }

                try {
                    jwtUtils.validateToken(authHeader);

                    // Add user display name, role, and real client IP for downstream services
                    String email = jwtUtils.extractUsername(authHeader);
                    String name = jwtUtils.extractName(authHeader);
                    String role = jwtUtils.extractRole(authHeader);
                    String userId = jwtUtils.extractUserId(authHeader);

                    // Get the real client IP from X-Forwarded-For, fallback to remote addr
                    String clientIp = request.getHeaders().getFirst("X-Forwarded-For");
                    if (clientIp == null || clientIp.isBlank()) {
                        java.net.InetSocketAddress remoteAddr = request.getRemoteAddress();
                        clientIp = (remoteAddr != null)
                                ? remoteAddr.getAddress().getHostAddress()
                                : "unknown";
                    } else {
                        // X-Forwarded-For can be a comma-separated list; first entry is the real client
                        clientIp = clientIp.split(",")[0].trim();
                    }
                    // Normalize IPv6 loopback to IPv4
                    if ("0:0:0:0:0:0:0:1".equals(clientIp) || "::1".equals(clientIp)) {
                        clientIp = "127.0.0.1";
                    }

                    String path = request.getURI().getPath();
                    if (path.startsWith("/admin/")) {
                        // Allow Registrar to access academic lookup data even if it's in the admin
                        // namespace
                        boolean isAcademicLookup = path.startsWith("/admin/departments") ||
                                path.startsWith("/admin/batches") ||
                                path.startsWith("/admin/sections") ||
                                path.startsWith("/admin/courses");

                        if (!"ROLE_ADMIN".equals(role) && !(isAcademicLookup && "ROLE_REGISTRAR".equals(role))) {
                            throw new ResponseStatusException(HttpStatus.FORBIDDEN,
                                    "Access denied: Admin role required for this administrative resource");
                        }
                    } else if (path.startsWith("/students")) {
                        // Allow student/alumni to access their own profile
                        boolean isSelfProfile = path.startsWith("/students/user/" + userId)
                                || path.equals("/students/me")
                                || path.equals("/students/alumni/me")
                                || path.startsWith("/students/alumni/user/" + userId);

                        // Allow authenticated access to photo, idcard, search, stats, graduated, and
                        // alumni endpoints
                        boolean isOpenStudentPath = path.contains("/photo")
                                || path.contains("/idcard")
                                || path.contains("/upload-")
                                || path.contains("/search")
                                || path.contains("/stats")
                                || path.contains("/graduated")
                                || path.startsWith("/students/alumni");

                        if (!("ROLE_ADMIN".equals(role) || "ROLE_REGISTRAR".equals(role)
                                || isSelfProfile || isOpenStudentPath)) {
                            throw new ResponseStatusException(HttpStatus.FORBIDDEN,
                                    "Access denied: Registrar or Admin role required, or you can only access your own profile");
                        }
                    } else if (path.startsWith("/auth/approve-alumni") || path.startsWith("/auth/reject-alumni")
                            || path.startsWith("/auth/pending-alumni")) {
                        if (!"ROLE_ADMIN".equals(role) && !"ROLE_REGISTRAR".equals(role)) {
                            throw new ResponseStatusException(HttpStatus.FORBIDDEN,
                                    "Access denied: Registrar or Admin role required");
                        }
                    } else if (path.startsWith("/requests/all") ||
                            path.startsWith("/documents/pending") ||
                            path.endsWith("/verify") ||
                            (path.startsWith("/documents/") && request.getMethod().name().equals("DELETE"))) {
                        if (!"ROLE_ADMIN".equals(role) && !"ROLE_REGISTRAR".equals(role)) {
                            throw new ResponseStatusException(HttpStatus.FORBIDDEN,
                                    "Access denied: Registrar or Admin role required for document management operations");
                        }
                    }

                    request = exchange.getRequest()
                            .mutate()
                            .header("loggedInUser", email)
                            .header("userName", name)
                            .header("userRole", role)
                            .header("userId", userId)
                            .header("X-Real-IP", clientIp)
                            .build();

                    return chain.filter(exchange.mutate().request(request).build());

                } catch (ResponseStatusException rse) {
                    throw rse; // Re-throw 403 Forbidden or other specific HTTP status exceptions
                } catch (Exception e) {
                    throw new ResponseStatusException(HttpStatus.UNAUTHORIZED,
                            "Unauthorized access to application: " + e.getMessage());
                }
            }
            return chain.filter(exchange);
        });
    }

    public static class Config {
    }
}
