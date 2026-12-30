export const MYSQL_SCHEMA_SQL = `-- CivicTrack — Public Issue Reporting & Tracking System
-- MySQL / MariaDB Schema for XAMPP (phpMyAdmin Import)
-- Compatible with PHP 8.x + PDO Prepared Statements

CREATE DATABASE IF NOT EXISTS civictrack
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE civictrack;

-- 1. Users table (residents, officers, administrators)
CREATE TABLE users (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(120) NOT NULL,
  email VARCHAR(160) NOT NULL UNIQUE,
  phone VARCHAR(40) NOT NULL DEFAULT '',
  address VARCHAR(255) NOT NULL DEFAULT '',
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('user', 'officer', 'admin') NOT NULL DEFAULT 'user',
  department VARCHAR(120) NOT NULL DEFAULT '',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 2. Issue categories table
CREATE TABLE categories (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE,
  slug VARCHAR(100) NOT NULL UNIQUE,
  description TEXT NOT NULL,
  icon VARCHAR(50) NOT NULL DEFAULT 'alert-circle',
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 3. Public issue reports table
CREATE TABLE reports (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  reference_no VARCHAR(32) NOT NULL UNIQUE,
  user_id INT UNSIGNED NULL,
  category_id INT UNSIGNED NOT NULL,
  title VARCHAR(180) NOT NULL,
  description TEXT NOT NULL,
  location VARCHAR(255) NOT NULL,
  district VARCHAR(100) NOT NULL,
  status ENUM('Submitted', 'In Progress', 'Resolved', 'Rejected') NOT NULL DEFAULT 'Submitted',
  photo_path VARCHAR(255) NULL,
  officer_remarks TEXT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_reports_status (status),
  INDEX idx_reports_category (category_id),
  INDEX idx_reports_user (user_id),
  CONSTRAINT fk_reports_user
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
  CONSTRAINT fk_reports_category
    FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE RESTRICT
) ENGINE=InnoDB;

-- 4. Report assignments table (links reports to officers)
CREATE TABLE report_assignments (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  report_id INT UNSIGNED NOT NULL,
  officer_id INT UNSIGNED NOT NULL,
  assigned_by INT UNSIGNED NULL,
  notes TEXT NULL,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  assigned_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_assign_report (report_id),
  INDEX idx_assign_officer (officer_id),
  CONSTRAINT fk_assign_report
    FOREIGN KEY (report_id) REFERENCES reports(id) ON DELETE CASCADE,
  CONSTRAINT fk_assign_officer
    FOREIGN KEY (officer_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_assign_admin
    FOREIGN KEY (assigned_by) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- 5. Status history audit trail table
CREATE TABLE status_history (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  report_id INT UNSIGNED NOT NULL,
  changed_by INT UNSIGNED NULL,
  changed_by_name VARCHAR(120) NOT NULL DEFAULT 'CivicTrack System',
  status ENUM('Submitted', 'In Progress', 'Resolved', 'Rejected') NOT NULL,
  remarks TEXT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_history_report (report_id),
  CONSTRAINT fk_history_report
    FOREIGN KEY (report_id) REFERENCES reports(id) ON DELETE CASCADE,
  CONSTRAINT fk_history_user
    FOREIGN KEY (changed_by) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- 6. Contact form messages table
CREATE TABLE contact_messages (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(120) NOT NULL,
  email VARCHAR(160) NOT NULL,
  subject VARCHAR(180) NOT NULL,
  message TEXT NOT NULL,
  is_read TINYINT(1) NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- Seed default public issue categories
INSERT INTO categories (name, slug, description, icon) VALUES
  ('Road Damage / Potholes', 'road-damage-potholes', 'Cracked asphalt, deep potholes, sunken manholes, and damaged road shoulders.', 'construction'),
  ('Damaged Streetlights', 'damaged-streetlights', 'Flickering, unlit, leaning, or broken municipal streetlamp poles.', 'lightbulb'),
  ('Garbage Collection', 'garbage-collection', 'Missed residential collections, overflowing public bins, and illegal dumping.', 'trash-2'),
  ('Blocked Drains', 'blocked-drains', 'Clogged stormwater grates, obstructed culverts, and standing floodwater.', 'waves'),
  ('Water Leakage', 'water-leakage', 'Burst supply mains, leaking street valves, and continuous pavement seepage.', 'droplets'),
  ('Other Public Issues', 'other-public-issues', 'Damaged park benches, faded crosswalk markings, and broken signage.', 'clipboard-list');
`;

export const PHP_DB_CONFIG_SAMPLE = `<?php
// civictrack/config/database.php
declare(strict_types=1);

$host = getenv('DB_HOST') ?: '127.0.0.1';
$db   = getenv('DB_NAME') ?: 'civictrack';
$user = getenv('DB_USER') ?: 'root';
$pass = getenv('DB_PASS') ?: '';
$charset = 'utf8mb4';

$dsn = "mysql:host=$host;dbname=$db;charset=$charset";
$options = [
    PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    PDO::ATTR_EMULATE_PREPARES   => false,
];

$pdo = new PDO($dsn, $user, $pass, $options);
`;

export const XAMPP_FOLDER_STRUCTURE = `civictrack/
├── index.php
├── about.php
├── contact.php
├── login.php
├── register.php
├── logout.php
├── config/
│   ├── database.php
│   ├── auth.php
│   └── csrf.php
├── includes/
│   ├── header.php
│   ├── footer.php
│   └── flash.php
├── assets/
│   ├── css/style.css
│   ├── js/app.js
│   └── images/
├── user/
│   ├── dashboard.php
│   ├── report_issue.php
│   └── my_reports.php
├── officer/
│   ├── dashboard.php
│   └── update_report.php
├── admin/
│   ├── dashboard.php
│   ├── reports.php
│   ├── assign_report.php
│   ├── users.php
│   └── categories.php
├── uploads/
└── database/
    └── civictrack.sql`;
