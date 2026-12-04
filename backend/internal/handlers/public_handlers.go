package handlers

import (
	"net/http"
	"strconv"

	"github.com/go-chi/chi/v5"
	"github.com/jackc/pgx/v5/pgxpool"

	"github.com/church-connect/backend/internal/models"
	"github.com/church-connect/backend/internal/repositories"
)

func limitFromRequest(r *http.Request, fallback int) int {
	value, err := strconv.Atoi(r.URL.Query().Get("limit"))
	if err != nil || value < 1 {
		return fallback
	}
	if value > 50 {
		return 50
	}
	return value
}

func Home(pool *pgxpool.Pool) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		if pool == nil {
			WriteJSON(w, http.StatusServiceUnavailable, map[string]string{"error": "database unavailable"})
			return
		}
		repo := repositories.NewPublicRepository(pool)
		ctx := r.Context()
		profile, err := repo.ChurchProfile(ctx)
		if err != nil {
			WriteJSON(w, http.StatusInternalServerError, map[string]string{"error": "could not load church profile"})
			return
		}
		branches, err := repo.Branches(ctx, 6)
		if err != nil {
			WriteJSON(w, http.StatusInternalServerError, map[string]string{"error": "could not load branches"})
			return
		}
		events, err := repo.UpcomingEvents(ctx, 3)
		if err != nil {
			WriteJSON(w, http.StatusInternalServerError, map[string]string{"error": "could not load events"})
			return
		}
		sermons, err := repo.LatestSermons(ctx, 3)
		if err != nil {
			WriteJSON(w, http.StatusInternalServerError, map[string]string{"error": "could not load sermons"})
			return
		}
		announcements, err := repo.LatestAnnouncements(ctx, 3)
		if err != nil {
			WriteJSON(w, http.StatusInternalServerError, map[string]string{"error": "could not load announcements"})
			return
		}

		WriteJSON(w, http.StatusOK, map[string]any{
			"profile":       profile,
			"branches":      branches,
			"events":        events,
			"sermons":       sermons,
			"announcements": announcements,
		})
	}
}

func BranchList(pool *pgxpool.Pool) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		if pool == nil {
			WriteJSON(w, http.StatusServiceUnavailable, map[string]string{"error": "database unavailable"})
			return
		}
		items, err := repositories.NewPublicRepository(pool).Branches(r.Context(), limitFromRequest(r, 50))
		if err != nil {
			WriteJSON(w, http.StatusInternalServerError, map[string]string{"error": "could not load branches"})
			return
		}
		WriteJSON(w, http.StatusOK, map[string][]models.Branch{"data": items})
	}
}

func EventList(pool *pgxpool.Pool) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		if pool == nil {
			WriteJSON(w, http.StatusServiceUnavailable, map[string]string{"error": "database unavailable"})
			return
		}
		items, err := repositories.NewPublicRepository(pool).UpcomingEvents(r.Context(), limitFromRequest(r, 50))
		if err != nil {
			WriteJSON(w, http.StatusInternalServerError, map[string]string{"error": "could not load events"})
			return
		}
		WriteJSON(w, http.StatusOK, map[string][]models.Event{"data": items})
	}
}

func SermonList(pool *pgxpool.Pool) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		if pool == nil {
			WriteJSON(w, http.StatusServiceUnavailable, map[string]string{"error": "database unavailable"})
			return
		}
		items, err := repositories.NewPublicRepository(pool).LatestSermons(r.Context(), limitFromRequest(r, 50))
		if err != nil {
			WriteJSON(w, http.StatusInternalServerError, map[string]string{"error": "could not load sermons"})
			return
		}
		WriteJSON(w, http.StatusOK, map[string][]models.Sermon{"data": items})
	}
}

func AnnouncementList(pool *pgxpool.Pool) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		if pool == nil {
			WriteJSON(w, http.StatusServiceUnavailable, map[string]string{"error": "database unavailable"})
			return
		}
		items, err := repositories.NewPublicRepository(pool).LatestAnnouncements(r.Context(), limitFromRequest(r, 50))
		if err != nil {
			WriteJSON(w, http.StatusInternalServerError, map[string]string{"error": "could not load announcements"})
			return
		}
		WriteJSON(w, http.StatusOK, map[string][]models.Announcement{"data": items})
	}
}

func BranchDetail(pool *pgxpool.Pool) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		if pool == nil {
			WriteJSON(w, http.StatusServiceUnavailable, map[string]string{"error": "database unavailable"})
			return
		}
		item, err := repositories.NewPublicRepository(pool).Branch(r.Context(), chi.URLParam(r, "branchId"))
		if err != nil {
			WriteJSON(w, http.StatusInternalServerError, map[string]string{"error": "could not load branch"})
			return
		}
		if item == nil {
			WriteJSON(w, http.StatusNotFound, map[string]string{"error": "branch not found"})
			return
		}
		WriteJSON(w, http.StatusOK, item)
	}
}

func BranchEvents(pool *pgxpool.Pool) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		if pool == nil {
			WriteJSON(w, http.StatusServiceUnavailable, map[string]string{"error": "database unavailable"})
			return
		}
		items, err := repositories.NewPublicRepository(pool).BranchUpcomingEvents(r.Context(), chi.URLParam(r, "branchId"), limitFromRequest(r, 50))
		if err != nil {
			WriteJSON(w, http.StatusInternalServerError, map[string]string{"error": "could not load branch events"})
			return
		}
		WriteJSON(w, http.StatusOK, map[string][]models.Event{"data": items})
	}
}

func BranchSermons(pool *pgxpool.Pool) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		if pool == nil {
			WriteJSON(w, http.StatusServiceUnavailable, map[string]string{"error": "database unavailable"})
			return
		}
		items, err := repositories.NewPublicRepository(pool).BranchLatestSermons(r.Context(), chi.URLParam(r, "branchId"), limitFromRequest(r, 50))
		if err != nil {
			WriteJSON(w, http.StatusInternalServerError, map[string]string{"error": "could not load branch sermons"})
			return
		}
		WriteJSON(w, http.StatusOK, map[string][]models.Sermon{"data": items})
	}
}

func EventDetail(pool *pgxpool.Pool) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		if pool == nil {
			WriteJSON(w, http.StatusServiceUnavailable, map[string]string{"error": "database unavailable"})
			return
		}
		item, err := repositories.NewPublicRepository(pool).Event(r.Context(), chi.URLParam(r, "eventId"))
		if err != nil {
			WriteJSON(w, http.StatusInternalServerError, map[string]string{"error": "could not load event"})
			return
		}
		if item == nil {
			WriteJSON(w, http.StatusNotFound, map[string]string{"error": "event not found"})
			return
		}
		WriteJSON(w, http.StatusOK, item)
	}
}

func Router(pool *pgxpool.Pool) http.Handler {
	r := chi.NewRouter()

	r.Get("/", Home(pool))
	r.Get("/branches", BranchList(pool))
	r.Get("/events", EventList(pool))
	r.Get("/sermons", SermonList(pool))
	r.Get("/announcements", AnnouncementList(pool))
	r.Get("/branch/{branchId}", BranchDetail(pool))
	r.Get("/branch/{branchId}/events", BranchEvents(pool))
	r.Get("/branch/{branchId}/sermons", BranchSermons(pool))
	r.Get("/event/{eventId}", EventDetail(pool))

	return r
}
