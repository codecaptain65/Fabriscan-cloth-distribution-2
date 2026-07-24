CREATE TABLE users (
  user_id       INT AUTO_INCREMENT PRIMARY KEY,
  name          VARCHAR(100) NOT NULL,
  email         VARCHAR(150) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role          ENUM('donor','volunteer','site_contact','sorting_team_head','org_rep','admin') NOT NULL,
  is_active     BOOLEAN NOT NULL DEFAULT FALSE,
  created_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE bins (
  bin_id          INT AUTO_INCREMENT PRIMARY KEY,
  barcode         VARCHAR(50) NOT NULL UNIQUE,
  location_name   VARCHAR(150) NOT NULL,
  site_contact_id INT,
  status          ENUM('active','full','inactive') NOT NULL DEFAULT 'active',
  created_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (site_contact_id)
    REFERENCES users(user_id) ON DELETE RESTRICT
);

CREATE TABLE deposits (
  deposit_id   INT AUTO_INCREMENT PRIMARY KEY,
  item_barcode VARCHAR(60) NOT NULL UNIQUE,
  bin_id       INT NOT NULL,
  donor_id     INT NOT NULL,
  deposited_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (bin_id)   REFERENCES bins(bin_id)   ON DELETE RESTRICT,
  FOREIGN KEY (donor_id) REFERENCES users(user_id) ON DELETE RESTRICT
);

CREATE TABLE collections (
  collection_id         INT AUTO_INCREMENT PRIMARY KEY,
  bin_id                INT NOT NULL,
  volunteer_id          INT NOT NULL,
  site_contact_id       INT NOT NULL,
  site_contact_approved BOOLEAN NOT NULL DEFAULT FALSE,
  collected_at          DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (bin_id)
    REFERENCES bins(bin_id) ON DELETE RESTRICT,
  FOREIGN KEY (volunteer_id)
    REFERENCES users(user_id) ON DELETE RESTRICT,
  FOREIGN KEY (site_contact_id)
    REFERENCES users(user_id) ON DELETE RESTRICT
);

CREATE TABLE inventory (
  inventory_id  INT AUTO_INCREMENT PRIMARY KEY,
  deposit_id    INT NOT NULL UNIQUE,
  collection_id INT NOT NULL,
  status        ENUM('available','distributed') NOT NULL DEFAULT 'available',
  arrived_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (deposit_id)
    REFERENCES deposits(deposit_id) ON DELETE RESTRICT,
  FOREIGN KEY (collection_id)
    REFERENCES collections(collection_id) ON DELETE RESTRICT
);

CREATE TABLE organisations (
  org_id         INT AUTO_INCREMENT PRIMARY KEY,
  name           VARCHAR(150) NOT NULL,
  contact_person VARCHAR(100) NOT NULL,
  contact_email  VARCHAR(150) NOT NULL,
  status         ENUM('pending','approved','rejected','suspended')
                 NOT NULL DEFAULT 'pending',
  approved_by    INT,
  created_at     DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (approved_by)
    REFERENCES users(user_id) ON DELETE RESTRICT
);

CREATE TABLE distributions (
  distribution_id INT AUTO_INCREMENT PRIMARY KEY,
  inventory_id    INT NOT NULL UNIQUE,
  org_id          INT NOT NULL,
  distributed_by  INT NOT NULL,
  org_rep_id      INT NOT NULL,
  distributed_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (inventory_id)
    REFERENCES inventory(inventory_id) ON DELETE RESTRICT,
  FOREIGN KEY (org_id)
    REFERENCES organisations(org_id) ON DELETE RESTRICT,
  FOREIGN KEY (distributed_by)
    REFERENCES users(user_id) ON DELETE RESTRICT,
  FOREIGN KEY (org_rep_id)
    REFERENCES users(user_id) ON DELETE RESTRICT
);
