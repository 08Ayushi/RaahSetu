--- raahsetu.route_stops definition

CREATE TABLE `route_stops` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `route_id` bigint NOT NULL,
  `stop_id` bigint NOT NULL,
  `stop_sequence` int NOT NULL,
  `distance_from_start_km` decimal(6,2) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `route_id` (`route_id`,`stop_sequence`),
  UNIQUE KEY `UKk42w9gpraje849tsgwy3cuaqj` (`route_id`,`stop_sequence`),
  KEY `stop_id` (`stop_id`),
  CONSTRAINT `route_stops_ibfk_1` FOREIGN KEY (`route_id`) REFERENCES `routes` (`id`) ON DELETE CASCADE,
  CONSTRAINT `route_stops_ibfk_2` FOREIGN KEY (`stop_id`) REFERENCES `stops` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=22 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- raahsetu.routes definition

CREATE TABLE `routes` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `route_number` varchar(20) NOT NULL,
  `route_name` varchar(200) NOT NULL,
  `start_stop_id` bigint NOT NULL,
  `end_stop_id` bigint NOT NULL,
  `total_stops` int DEFAULT '0',
  `is_active` tinyint(1) DEFAULT '1',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `start_stop_id` (`start_stop_id`),
  KEY `end_stop_id` (`end_stop_id`),
  CONSTRAINT `routes_ibfk_1` FOREIGN KEY (`start_stop_id`) REFERENCES `stops` (`id`),
  CONSTRAINT `routes_ibfk_2` FOREIGN KEY (`end_stop_id`) REFERENCES `stops` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;


-- raahsetu.saved_routes definition

CREATE TABLE `saved_routes` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `user_id` bigint NOT NULL,
  `source_stop_id` bigint NOT NULL,
  `dest_stop_id` bigint NOT NULL,
  `label` varchar(100) DEFAULT NULL,
  `saved_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `user_id` (`user_id`),
  KEY `source_stop_id` (`source_stop_id`),
  KEY `dest_stop_id` (`dest_stop_id`),
  CONSTRAINT `saved_routes_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `saved_routes_ibfk_2` FOREIGN KEY (`source_stop_id`) REFERENCES `stops` (`id`),
  CONSTRAINT `saved_routes_ibfk_3` FOREIGN KEY (`dest_stop_id`) REFERENCES `stops` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- raahsetu.stops definition

CREATE TABLE `stops` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `stop_name` varchar(150) NOT NULL,
  `latitude` decimal(9,6) NOT NULL,
  `longitude` decimal(9,6) NOT NULL,
  `landmark` varchar(200) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- raahsetu.users definition

CREATE TABLE `users` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL,
  `email` varchar(150) NOT NULL,
  `password` varchar(255) NOT NULL,
  `role` enum('USER','ADMIN') DEFAULT 'USER',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `gender` varchar(20) DEFAULT NULL,
  `phone` varchar(10) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `email` (`email`),
  UNIQUE KEY `UK_du5v5sr43g5bfnji4vb8hg5s3` (`phone`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;