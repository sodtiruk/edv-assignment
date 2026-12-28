SET NAMES utf8mb4; -- สำหรับรองรับภาษาไทยและอีโมจิ

CREATE TABLE IF NOT EXISTS users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

INSERT INTO users (email, password) VALUES
    ('sodtiruk22@gmail.com', '1234'),
    ('admin@gmail.com', '1234');


CREATE TABLE IF NOT EXISTS accounts (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    name VARCHAR(100) NOT NULL,
    opening_balance DECIMAL(12,2) NOT NULL DEFAULT 0,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uq_account_name (user_id, name),
    UNIQUE KEY uq_account_owner (id, user_id),
    FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS categories (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    name VARCHAR(100) NOT NULL,
    type ENUM('income','expense') NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uq_category_name (user_id, type, name),
    UNIQUE KEY uq_category_owner (id, user_id),
    FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS transactions (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    account_id BIGINT NOT NULL,
    category_id BIGINT NOT NULL,
    amount DECIMAL(12,2) NOT NULL CHECK (amount > 0),

    -- transaction date คือ วันที่เงินเข้าหรือออกจริง ซึ่งผู้ใช้เลือกเองตอนเพิ่มรายการ
    txn_date DATE NOT NULL,

    note VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    KEY idx_user_date (user_id, txn_date),
    FOREIGN KEY (user_id) REFERENCES users(id),
    -- กันไม่ให้ใช้บัญชีหรือประเภทของผู้ใช้คนอื่น
    FOREIGN KEY (account_id, user_id) REFERENCES accounts(id, user_id),
    FOREIGN KEY (category_id, user_id) REFERENCES categories(id, user_id)
);

CREATE TABLE IF NOT EXISTS censor_words (
    word       VARCHAR(255) PRIMARY KEY,
    is_allowed BOOLEAN NOT NULL DEFAULT false -- false = คำหยาบ, true = คำยกเว้น
);

INSERT INTO censor_words (word, is_allowed) VALUES
    ('damn', false),
    ('fuck', false),
    ('shit', false),
    ('bitch', false),
    ('asshole', false),
    ('เหี้ย', false),
    ('สัส', false),
    ('ควย', false),
    ('เย็ด', false),
    ('ระยำ', false);