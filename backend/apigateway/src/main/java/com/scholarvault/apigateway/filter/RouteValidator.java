package com.scholarvault.apigateway.filter;

import org.springframework.http.server.reactive.ServerHttpRequest;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.function.Predicate;

@Component
public class RouteValidator {

        public static final List<String> openApiEndpoints = List.of(
                        "/auth/login",
                        "/auth/register",
                        "/auth/register-alumni",
                        "/auth/forgot-password",
                        "/auth/reset-password",
                        "/auth/roles",
                        "/eureka");

        public Predicate<ServerHttpRequest> isSecured = request -> {
                if (request.getMethod().name().equals("OPTIONS")) {
                        return false;
                }

                String path = request.getURI().getPath();

                boolean isOpenApi = openApiEndpoints.stream().anyMatch(path::equals);
                boolean isSwagger = path.contains("/swagger-ui") || path.contains("/v3/api-docs");

                return !(isOpenApi || isSwagger);
        };

}
