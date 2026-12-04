package handlers

import (
	"encoding/json"
	"net/http"

	"github.com/go-chi/chi/v5"
	"github.com/jackc/pgx/v5/pgxpool"

	"github.com/church-connect/backend/internal/repositories"
)

type BranchInput struct {
	Name        string `json:"name"`
	Description string `json:"description"`
	Address     string `json:"address"`
	City        string `json:"city"`
	Country     string `json:"country"`
	Phone       string `json:"phone"`
	Email       string `json:"email"`
	IsActive    bool   `json:"isActive"`
}

func decodeBranchInput(w http.ResponseWriter, r *http.Request) (BranchInput, bool) {
	var input BranchInput
	if err := json.NewDecoder(r.Body).Decode(&input); err != nil {
		WriteJSON(w, http.StatusBadRequest, map[string]string{"error": "invalid request body"})
		return input, false
	}
	if input.Name == "" {
		WriteJSON(w, http.StatusBadRequest, map[string]string{"error": "branch name is required"})
		return input, false
	}
	return input, true
}

func CreateBranch(pool *pgxpool.Pool) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		if pool == nil {
			WriteJSON(w, http.StatusServiceUnavailable, map[string]string{"error": "database unavailable"})
			return
		}
		input, valid := decodeBranchInput(w, r)
		if !valid {
			return
		}
		item, err := repositories.NewBranchRepository(pool).Create(r.Context(), input.Name, input.Description, input.Address, input.City, input.Country, input.Phone, input.Email, input.IsActive)
		if err != nil {
			WriteJSON(w, http.StatusConflict, map[string]string{"error": "could not create branch"})
			return
		}
		WriteJSON(w, http.StatusCreated, item)
	}
}

func UpdateBranch(pool *pgxpool.Pool) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		if pool == nil {
			WriteJSON(w, http.StatusServiceUnavailable, map[string]string{"error": "database unavailable"})
			return
		}
		input, valid := decodeBranchInput(w, r)
		if !valid {
			return
		}
		item, err := repositories.NewBranchRepository(pool).Update(r.Context(), chi.URLParam(r, "branchId"), input.Name, input.Description, input.Address, input.City, input.Country, input.Phone, input.Email, input.IsActive)
		if err != nil {
			WriteJSON(w, http.StatusNotFound, map[string]string{"error": "branch not found"})
			return
		}
		WriteJSON(w, http.StatusOK, item)
	}
}

func BranchAdministrators(pool *pgxpool.Pool) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		if pool == nil {
			WriteJSON(w, http.StatusServiceUnavailable, map[string]string{"error": "database unavailable"})
			return
		}
		repo := repositories.NewBranchRepository(pool)
		administrators, err := repo.Administrators(r.Context(), chi.URLParam(r, "branchId"))
		if err != nil {
			WriteJSON(w, http.StatusInternalServerError, map[string]string{"error": "could not load branch administrators"})
			return
		}
		available, err := repo.AvailableUsers(r.Context())
		if err != nil {
			WriteJSON(w, http.StatusInternalServerError, map[string]string{"error": "could not load available users"})
			return
		}
		WriteJSON(w, http.StatusOK, map[string]any{"administrators": administrators, "availableUsers": available})
	}
}

func AssignBranchAdministrator(pool *pgxpool.Pool) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		if pool == nil {
			WriteJSON(w, http.StatusServiceUnavailable, map[string]string{"error": "database unavailable"})
			return
		}
		var input struct {
			UserID string `json:"userId"`
		}
		if err := json.NewDecoder(r.Body).Decode(&input); err != nil || input.UserID == "" {
			WriteJSON(w, http.StatusBadRequest, map[string]string{"error": "userId is required"})
			return
		}
		if err := repositories.NewBranchRepository(pool).AssignAdministrator(r.Context(), chi.URLParam(r, "branchId"), input.UserID); err != nil {
			WriteJSON(w, http.StatusBadRequest, map[string]string{"error": "could not assign administrator"})
			return
		}
		WriteJSON(w, http.StatusOK, map[string]string{"status": "assigned"})
	}
}

func RemoveBranchAdministrator(pool *pgxpool.Pool) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		if pool == nil {
			WriteJSON(w, http.StatusServiceUnavailable, map[string]string{"error": "database unavailable"})
			return
		}
		if err := repositories.NewBranchRepository(pool).RemoveAdministrator(r.Context(), chi.URLParam(r, "branchId"), chi.URLParam(r, "userId")); err != nil {
			WriteJSON(w, http.StatusBadRequest, map[string]string{"error": "could not remove administrator"})
			return
		}
		WriteJSON(w, http.StatusOK, map[string]string{"status": "removed"})
	}
}

func AdminBranchList(pool *pgxpool.Pool) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		if pool == nil {
			WriteJSON(w, http.StatusServiceUnavailable, map[string]string{"error": "database unavailable"})
			return
		}
		items, err := repositories.NewBranchRepository(pool).AllBranches(r.Context())
		if err != nil {
			WriteJSON(w, http.StatusInternalServerError, map[string]string{"error": "could not load branches"})
			return
		}
		WriteJSON(w, http.StatusOK, map[string]any{"data": items})
	}
}
