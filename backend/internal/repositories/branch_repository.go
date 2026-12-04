package repositories

import (
	"context"
	"database/sql"
	"strings"

	"github.com/jackc/pgx/v5/pgxpool"

	"github.com/church-connect/backend/internal/models"
)

type BranchRepository struct {
	pool *pgxpool.Pool
}

func NewBranchRepository(pool *pgxpool.Pool) *BranchRepository {
	return &BranchRepository{pool: pool}
}

func Slugify(value string) string {
	value = strings.ToLower(strings.TrimSpace(value))
	var result strings.Builder
	previousDash := false
	for _, char := range value {
		if char >= 'a' && char <= 'z' || char >= '0' && char <= '9' {
			result.WriteRune(char)
			previousDash = false
		} else if !previousDash {
			result.WriteByte('-')
			previousDash = true
		}
	}
	return strings.Trim(result.String(), "-")
}

func (r *BranchRepository) Create(ctx context.Context, name, description, address, city, country, phone, email string, isActive bool) (*models.Branch, error) {
	slug := Slugify(name)
	var item models.Branch
	err := r.pool.QueryRow(ctx, `
		INSERT INTO branches (name, slug, description, address, city, country, phone, email, is_active)
		VALUES ($1, $2, NULLIF($3,''), NULLIF($4,''), NULLIF($5,''), NULLIF($6,''), NULLIF($7,''), NULLIF($8,''), $9)
		RETURNING id::text, name, slug, COALESCE(description,''), COALESCE(address,''), COALESCE(city,''), COALESCE(country,''),
		          COALESCE(phone,''), COALESCE(email,''), is_active, created_at
	`, name, slug, description, address, city, country, phone, email, isActive).Scan(
		&item.ID, &item.Name, &item.Slug, &item.Description, &item.Address, &item.City, &item.Country, &item.Phone, &item.Email, &item.IsActive, &item.CreatedAt,
	)
	if err != nil {
		return nil, err
	}
	return &item, nil
}

func (r *BranchRepository) Update(ctx context.Context, id, name, description, address, city, country, phone, email string, isActive bool) (*models.Branch, error) {
	slug := Slugify(name)
	var item models.Branch
	err := r.pool.QueryRow(ctx, `
		UPDATE branches SET name=$2, slug=$3, description=NULLIF($4,''), address=NULLIF($5,''), city=NULLIF($6,''),
		                    country=NULLIF($7,''), phone=NULLIF($8,''), email=NULLIF($9,''), is_active=$10, updated_at=NOW()
		WHERE id=$1::uuid
		RETURNING id::text, name, slug, COALESCE(description,''), COALESCE(address,''), COALESCE(city,''), COALESCE(country,''),
		          COALESCE(phone,''), COALESCE(email,''), is_active, created_at
	`, id, name, slug, description, address, city, country, phone, email, isActive).Scan(
		&item.ID, &item.Name, &item.Slug, &item.Description, &item.Address, &item.City, &item.Country, &item.Phone, &item.Email, &item.IsActive, &item.CreatedAt,
	)
	if err != nil {
		return nil, err
	}
	return &item, nil
}

func (r *BranchRepository) Administrators(ctx context.Context, branchID string) ([]models.BranchAdministrator, error) {
	rows, err := r.pool.Query(ctx, `
		SELECT u.id::text, u.full_name, u.email, u.is_active
		FROM users u JOIN roles role ON role.id = u.role_id
		WHERE u.branch_id=$1::uuid AND role.name IN ('branch_admin','super_admin')
		ORDER BY u.full_name
	`, branchID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	var result []models.BranchAdministrator
	for rows.Next() {
		var item models.BranchAdministrator
		if err := rows.Scan(&item.ID, &item.FullName, &item.Email, &item.IsActive); err != nil {
			return nil, err
		}
		result = append(result, item)
	}
	return result, rows.Err()
}

func (r *BranchRepository) AvailableUsers(ctx context.Context) ([]models.UserOption, error) {
	rows, err := r.pool.Query(ctx, `
		SELECT u.id::text, u.full_name, u.email
		FROM users u JOIN roles role ON role.id = u.role_id
		WHERE u.is_active=TRUE AND role.name IN ('branch_admin','super_admin')
		ORDER BY u.full_name
	`)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	var result []models.UserOption
	for rows.Next() {
		var item models.UserOption
		if err := rows.Scan(&item.ID, &item.FullName, &item.Email); err != nil {
			return nil, err
		}
		result = append(result, item)
	}
	return result, rows.Err()
}

func (r *BranchRepository) AssignAdministrator(ctx context.Context, branchID, userID string) error {
	var roleID sql.NullString
	err := r.pool.QueryRow(ctx, `SELECT id::text FROM roles WHERE name='branch_admin'`).Scan(&roleID)
	if err != nil {
		return err
	}
	_, err = r.pool.Exec(ctx, `UPDATE users SET branch_id=$1::uuid, role_id=$2::uuid, updated_at=NOW() WHERE id=$3::uuid AND is_active=TRUE`, branchID, roleID.String, userID)
	return err
}

func (r *BranchRepository) RemoveAdministrator(ctx context.Context, branchID, userID string) error {
	_, err := r.pool.Exec(ctx, `UPDATE users SET branch_id=NULL, updated_at=NOW() WHERE id=$1::uuid AND branch_id=$2::uuid`, userID, branchID)
	return err
}

func (r *BranchRepository) AllBranches(ctx context.Context) ([]models.Branch, error) {
	rows, err := r.pool.Query(ctx, `
		SELECT id::text, name, slug, COALESCE(description,''), COALESCE(address,''), COALESCE(city,''), COALESCE(country,''),
		       COALESCE(phone,''), COALESCE(email,''), is_active, created_at
		FROM branches ORDER BY name ASC
	`)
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
