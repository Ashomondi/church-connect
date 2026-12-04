package repositories

import (
	"context"
	"database/sql"
	"time"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"

	"github.com/church-connect/backend/internal/models"
)

type PublicRepository struct {
	pool *pgxpool.Pool
}

func NewPublicRepository(pool *pgxpool.Pool) *PublicRepository {
	return &PublicRepository{pool: pool}
}

func (r *PublicRepository) ChurchProfile(ctx context.Context) (*models.ChurchProfile, error) {
	var profile models.ChurchProfile
	var tagline, introduction, phone, email, address, website sql.NullString
	err := r.pool.QueryRow(ctx, `
		SELECT id, name, tagline, introduction, phone, email, address, website, updated_at
		FROM church_profile WHERE id = 1
	`).Scan(&profile.ID, &profile.Name, &tagline, &introduction, &phone, &email, &address, &website, &profile.UpdatedAt)
	if err == pgx.ErrNoRows {
		return nil, nil
	}
	if err != nil {
		return nil, err
	}
	profile.Tagline = tagline.String
	profile.Introduction = introduction.String
	profile.Phone = phone.String
	profile.Email = email.String
	profile.Address = address.String
	profile.Website = website.String
	return &profile, nil
}

func (r *PublicRepository) Branches(ctx context.Context, limit int) ([]models.Branch, error) {
	rows, err := r.pool.Query(ctx, `
		SELECT id::text, name, slug, COALESCE(description,''), COALESCE(address,''), COALESCE(city,''), COALESCE(country,''),
		       COALESCE(phone,''), COALESCE(email,''), is_active, created_at
		FROM branches WHERE is_active = TRUE ORDER BY name ASC LIMIT $1
	`, limit)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	var result []models.Branch
	for rows.Next() {
		var item models.Branch
		if err := rows.Scan(&item.ID, &item.Name, &item.Slug, &item.Description, &item.Address, &item.City, &item.Country, &item.Phone, &item.Email, &item.IsActive, &item.CreatedAt); err != nil {
			return nil, err
		}
		result = append(result, item)
	}
	return result, rows.Err()
}

func (r *PublicRepository) UpcomingEvents(ctx context.Context, limit int) ([]models.Event, error) {
	rows, err := r.pool.Query(ctx, `
		SELECT e.id::text, e.branch_id::text, COALESCE(b.name,''), COALESCE(ec.name,''), e.title, e.slug,
		       COALESCE(e.description,''), COALESCE(e.location,''), e.starts_at, e.ends_at, e.is_published
		FROM events e
		LEFT JOIN branches b ON b.id = e.branch_id
		LEFT JOIN event_categories ec ON ec.id = e.category_id
		WHERE e.is_published = TRUE AND e.starts_at >= NOW()
		ORDER BY e.starts_at ASC LIMIT $1
	`, limit)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	return scanEvents(rows)
}

func (r *PublicRepository) LatestSermons(ctx context.Context, limit int) ([]models.Sermon, error) {
	rows, err := r.pool.Query(ctx, `
		SELECT s.id::text, s.branch_id::text, COALESCE(b.name,''), COALESCE(u.full_name,''), s.title, s.slug,
		       COALESCE(s.description,''), COALESCE(s.video_url,''), COALESCE(s.thumbnail_url,''),
		       s.preached_at, COALESCE(s.series_name,''), s.is_published
		FROM sermons s LEFT JOIN branches b ON b.id = s.branch_id
		LEFT JOIN users u ON u.id = s.speaker_id
		WHERE s.is_published = TRUE
		ORDER BY COALESCE(s.preached_at::timestamptz, s.created_at) DESC LIMIT $1
	`, limit)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	var result []models.Sermon
	for rows.Next() {
		var item models.Sermon
		var branchID *string
		var preachedDate *time.Time
		if err := rows.Scan(&item.ID, &branchID, &item.BranchName, &item.SpeakerName, &item.Title, &item.Slug, &item.Description, &item.VideoURL, &item.ThumbnailURL, &preachedDate, &item.SeriesName, &item.IsPublished); err != nil {
			return nil, err
		}
		item.BranchID = branchID
		item.PreachedAt = preachedDate
		result = append(result, item)
	}
	return result, rows.Err()
}

func (r *PublicRepository) LatestAnnouncements(ctx context.Context, limit int) ([]models.Announcement, error) {
	rows, err := r.pool.Query(ctx, `
		SELECT a.id::text, a.branch_id::text, COALESCE(b.name,''), a.title, a.body,
		       a.starts_at, a.ends_at, a.is_published, a.created_at
		FROM announcements a LEFT JOIN branches b ON b.id = a.branch_id
		WHERE a.is_published = TRUE
		  AND (a.starts_at IS NULL OR a.starts_at <= NOW())
		  AND (a.ends_at IS NULL OR a.ends_at >= NOW())
		ORDER BY a.created_at DESC LIMIT $1
	`, limit)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	var result []models.Announcement
	for rows.Next() {
		var item models.Announcement
		var branchID *string
		if err := rows.Scan(&item.ID, &branchID, &item.BranchName, &item.Title, &item.Body, &item.StartsAt, &item.EndsAt, &item.IsPublished, &item.CreatedAt); err != nil {
			return nil, err
		}
		item.BranchID = branchID
		result = append(result, item)
	}
	return result, rows.Err()
}

func (r *PublicRepository) Branch(ctx context.Context, id string) (*models.Branch, error) {
	var item models.Branch
	err := r.pool.QueryRow(ctx, `
		SELECT id::text, name, slug, COALESCE(description,''), COALESCE(address,''), COALESCE(city,''), COALESCE(country,''),
		       COALESCE(phone,''), COALESCE(email,''), is_active, created_at
		FROM branches WHERE id = $1::uuid AND is_active = TRUE
	`, id).Scan(&item.ID, &item.Name, &item.Slug, &item.Description, &item.Address, &item.City, &item.Country, &item.Phone, &item.Email, &item.IsActive, &item.CreatedAt)
	if err == pgx.ErrNoRows {
		return nil, nil
	}
	if err != nil {
		return nil, err
	}
	return &item, nil
}

func (r *PublicRepository) BranchUpcomingEvents(ctx context.Context, branchID string, limit int) ([]models.Event, error) {
	rows, err := r.pool.Query(ctx, `
		SELECT e.id::text, e.branch_id::text, COALESCE(b.name,''), COALESCE(ec.name,''), e.title, e.slug,
		       COALESCE(e.description,''), COALESCE(e.location,''), e.starts_at, e.ends_at, e.is_published
		FROM events e
		JOIN branches b ON b.id = e.branch_id
		LEFT JOIN event_categories ec ON ec.id = e.category_id
		WHERE e.branch_id = $1::uuid AND e.is_published = TRUE AND e.starts_at >= NOW()
		ORDER BY e.starts_at ASC LIMIT $2
	`, branchID, limit)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	return scanEvents(rows)
}

func (r *PublicRepository) BranchLatestSermons(ctx context.Context, branchID string, limit int) ([]models.Sermon, error) {
	rows, err := r.pool.Query(ctx, `
		SELECT s.id::text, s.branch_id::text, COALESCE(b.name,''), COALESCE(u.full_name,''), s.title, s.slug,
		       COALESCE(s.description,''), COALESCE(s.video_url,''), COALESCE(s.thumbnail_url,''),
		       s.preached_at, COALESCE(s.series_name,''), s.is_published
		FROM sermons s JOIN branches b ON b.id = s.branch_id
		LEFT JOIN users u ON u.id = s.speaker_id
		WHERE s.branch_id = $1::uuid AND s.is_published = TRUE
		ORDER BY COALESCE(s.preached_at::timestamptz, s.created_at) DESC LIMIT $2
	`, branchID, limit)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	var result []models.Sermon
	for rows.Next() {
		var item models.Sermon
		var branchIDValue *string
		var preachedDate *time.Time
		if err := rows.Scan(&item.ID, &branchIDValue, &item.BranchName, &item.SpeakerName, &item.Title, &item.Slug, &item.Description, &item.VideoURL, &item.ThumbnailURL, &preachedDate, &item.SeriesName, &item.IsPublished); err != nil {
			return nil, err
		}
		item.BranchID = branchIDValue
		item.PreachedAt = preachedDate
		result = append(result, item)
	}
	return result, rows.Err()
}

func (r *PublicRepository) Event(ctx context.Context, id string) (*models.Event, error) {
	var item models.Event
	var branchID *string
	err := r.pool.QueryRow(ctx, `
		SELECT e.id::text, e.branch_id::text, COALESCE(b.name,''), COALESCE(ec.name,''), e.title, e.slug,
		       COALESCE(e.description,''), COALESCE(e.location,''), e.starts_at, e.ends_at, e.is_published
		FROM events e
		LEFT JOIN branches b ON b.id = e.branch_id
		LEFT JOIN event_categories ec ON ec.id = e.category_id
		WHERE e.id = $1::uuid AND e.is_published = TRUE
	`, id).Scan(&item.ID, &branchID, &item.BranchName, &item.CategoryName, &item.Title, &item.Slug, &item.Description, &item.Location, &item.StartsAt, &item.EndsAt, &item.IsPublished)
	if err == pgx.ErrNoRows {
		return nil, nil
	}
	if err != nil {
		return nil, err
	}
	item.BranchID = branchID
	return &item, nil
}

func scanEvents(rows pgx.Rows) ([]models.Event, error) {
	var result []models.Event
	for rows.Next() {
		var item models.Event
		var branchID *string
		if err := rows.Scan(&item.ID, &branchID, &item.BranchName, &item.CategoryName, &item.Title, &item.Slug, &item.Description, &item.Location, &item.StartsAt, &item.EndsAt, &item.IsPublished); err != nil {
			return nil, err
		}
		item.BranchID = branchID
		result = append(result, item)
	}
	return result, rows.Err()
}
