CREATE DATABASE IF NOT EXISTS restaurant_booking;
USE restaurant_booking;

CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('customer','admin') NOT NULL DEFAULT 'customer'
);

CREATE TABLE dining_tables (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(50) NOT NULL UNIQUE,
  seats INT NOT NULL
);

CREATE TABLE bookings (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  table_id INT NOT NULL,
  booking_date DATE NOT NULL,
  slot CHAR(5) NOT NULL,
  guests INT NOT NULL,
  phone VARCHAR(15) NOT NULL,
  -- 1 = confirmed, NULL = cancelled. NULLs are ignored by UNIQUE,
  -- so a cancelled table can be booked again.
  active TINYINT NULL DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY no_double_booking (table_id, booking_date, slot, active),
  FOREIGN KEY (user_id) REFERENCES users(id),
  FOREIGN KEY (table_id) REFERENCES dining_tables(id)
);

INSERT INTO dining_tables (name, seats) VALUES
 ('T1',2),('T2',2),('T3',4),('T4',4),('T5',6),('T6',8);
