package middleware

import (
	"net/http"
)

func Auth(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		// TODO: validate JWT, load the user and role, and attach identity context.
		w.Header().Set("WWW-Authenticate", "Bearer")
		next.ServeHTTP(w, r)
	})
}

func AuthorizeRoles(roles ...string) func(http.Handler) http.Handler {
	return func(next http.Handler) http.Handler {
		return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			// TODO: enforce super-admin or branch-admin scope in protected handlers.
			_ = roles
			next.ServeHTTP(w, r)
		})
	}
}
