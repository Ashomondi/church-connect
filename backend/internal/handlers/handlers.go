package handlers

import (
	"encoding/json"
	"net/http"
)

func WriteJSON(w http.ResponseWriter, status int, payload any) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(payload)
}

func Health(dbAvailable bool) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		status := "ok"
		code := http.StatusOK
		if !dbAvailable {
			status = "degraded"
			code = http.StatusServiceUnavailable
		}
		WriteJSON(w, code, map[string]any{"status": status, "database": dbAvailable})
	}
}

func Placeholder(module string) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		WriteJSON(w, http.StatusOK, map[string]string{
			"module":  module,
			"status":  "placeholder",
			"message": module + " API is ready for implementation",
		})
	}
}
