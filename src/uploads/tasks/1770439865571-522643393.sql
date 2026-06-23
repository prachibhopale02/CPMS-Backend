-- MySQL dump 10.13  Distrib 8.0.45, for Win64 (x86_64)
--
-- Host: localhost    Database: chemito
-- ------------------------------------------------------
-- Server version	8.0.45

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `activity_logs`
--

DROP TABLE IF EXISTS `activity_logs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `activity_logs` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int DEFAULT NULL,
  `action` varchar(255) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `user_id` (`user_id`),
  CONSTRAINT `activity_logs_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `activity_logs`
--

LOCK TABLES `activity_logs` WRITE;
/*!40000 ALTER TABLE `activity_logs` DISABLE KEYS */;
/*!40000 ALTER TABLE `activity_logs` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `admin`
--

DROP TABLE IF EXISTS `admin`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `admin` (
  `id` int NOT NULL AUTO_INCREMENT,
  `email` varchar(255) NOT NULL,
  `password` varchar(255) NOT NULL,
  `name` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `admin`
--

LOCK TABLES `admin` WRITE;
/*!40000 ALTER TABLE `admin` DISABLE KEYS */;
/*!40000 ALTER TABLE `admin` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `attendance`
--

DROP TABLE IF EXISTS `attendance`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `attendance` (
  `id` int NOT NULL AUTO_INCREMENT,
  `employee_id` int NOT NULL,
  `status` enum('Present','Absent') DEFAULT 'Present',
  `date` date NOT NULL,
  `check_in` time DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `attendance`
--

LOCK TABLES `attendance` WRITE;
/*!40000 ALTER TABLE `attendance` DISABLE KEYS */;
INSERT INTO `attendance` VALUES (1,10,'Present','2026-02-06','09:30:00','2026-02-06 05:17:02'),(2,22,'Present','2026-02-06','10:54:12','2026-02-06 05:24:12'),(3,24,'Present','2026-02-06','12:09:55','2026-02-06 06:39:55'),(4,1,'Present','2026-02-06','17:52:49','2026-02-06 12:22:49');
/*!40000 ALTER TABLE `attendance` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `audit_logs`
--

DROP TABLE IF EXISTS `audit_logs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `audit_logs` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int DEFAULT NULL,
  `user_name` varchar(100) DEFAULT NULL,
  `department` int DEFAULT NULL,
  `role` varchar(50) DEFAULT NULL,
  `action` varchar(50) DEFAULT NULL,
  `module` varchar(50) DEFAULT NULL,
  `status` varchar(20) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=25 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `audit_logs`
--

LOCK TABLES `audit_logs` WRITE;
/*!40000 ALTER TABLE `audit_logs` DISABLE KEYS */;
INSERT INTO `audit_logs` VALUES (1,18,'Prachi',1,'manager','Login','Auth','Success','2026-02-06 04:28:57'),(2,10,'manju',1,'employee','Login','Auth','Success','2026-02-06 04:29:16'),(3,18,'Prachi',1,'manager','Login','Auth','Success','2026-02-06 04:32:43'),(4,21,'Gayatri',4,'manager','Login','Auth','Success','2026-02-06 04:33:24'),(5,1,'tejal',4,'employee','Login','Auth','Success','2026-02-06 05:19:22'),(6,22,'prachi bhopale',4,'employee','Login','Auth','Success','2026-02-06 05:19:59'),(7,22,'prachi bhopale',4,'employee','Login','Auth','Success','2026-02-06 05:24:12'),(8,10,'manju',1,'employee','Login','Auth','Success','2026-02-06 05:59:07'),(9,22,'prachi bhopale',4,'employee','Login','Auth','Success','2026-02-06 05:59:33'),(10,24,'Alok Pardeshi',1,'employee','Login','Auth','Success','2026-02-06 06:39:55'),(11,18,'Prachi',1,'manager','Login','Auth','Success','2026-02-06 06:40:43'),(12,18,'Prachi',1,'manager','Login','Auth','Success','2026-02-06 07:04:12'),(13,18,'Prachi',1,'manager','Login','Auth','Success','2026-02-06 07:05:22'),(14,18,'Prachi',1,'manager','Login','Auth','Success','2026-02-06 08:09:34'),(15,10,'manju',1,'employee','Login','Auth','Success','2026-02-06 09:44:43'),(16,22,'prachi bhopale',4,'employee','Login','Auth','Success','2026-02-06 11:07:45'),(17,18,'Prachi',1,'manager','Login','Auth','Success','2026-02-06 11:13:46'),(18,18,'Prachi',1,'manager','Login','Auth','Success','2026-02-06 11:17:41'),(19,10,'manju',1,'employee','Login','Auth','Success','2026-02-06 11:20:47'),(20,10,'manju',1,'employee','Login','Auth','Success','2026-02-06 11:41:15'),(21,10,'manju',1,'employee','Login','Auth','Success','2026-02-06 12:05:32'),(22,18,'Prachi',1,'manager','Login','Auth','Success','2026-02-06 12:13:06'),(23,14,'Virat',4,'manager','Login','Auth','Success','2026-02-06 12:22:07'),(24,1,'tejal',4,'employee','Login','Auth','Success','2026-02-06 12:22:49');
/*!40000 ALTER TABLE `audit_logs` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `daily_status`
--

DROP TABLE IF EXISTS `daily_status`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `daily_status` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `task_id` int NOT NULL,
  `work_description` text NOT NULL,
  `work_hours` int DEFAULT NULL,
  `status_date` date NOT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `delete_status` enum('None','Pending','Approved','Rejected') NOT NULL DEFAULT 'None',
  `status` enum('todo','in-progress','completed') DEFAULT 'todo',
  PRIMARY KEY (`id`),
  UNIQUE KEY `user_id` (`user_id`,`task_id`,`status_date`),
  KEY `task_id` (`task_id`),
  CONSTRAINT `daily_status_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`),
  CONSTRAINT `daily_status_ibfk_2` FOREIGN KEY (`task_id`) REFERENCES `tasks` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `daily_status`
--

LOCK TABLES `daily_status` WRITE;
/*!40000 ALTER TABLE `daily_status` DISABLE KEYS */;
INSERT INTO `daily_status` VALUES (1,10,14,'asdfgj',1,'2026-02-03','2026-02-03 12:19:19','None','completed'),(2,10,15,'hgugbhb',2,'2026-02-03','2026-02-03 12:20:21','None','todo'),(3,10,20,'tyuiop',1,'2026-02-03','2026-02-03 12:33:47','None','completed'),(4,1,19,'abcd',2,'2026-02-03','2026-02-03 12:34:41','None','todo'),(5,1,21,'gayatri',2,'2026-02-04','2026-02-04 04:18:35','None','in-progress'),(6,1,19,'prachi',5,'2026-02-04','2026-02-04 04:46:54','None','todo'),(7,10,14,'manjusha',7,'2026-02-04','2026-02-04 05:09:59','None','todo'),(8,13,10,'i did my task ',2,'2026-02-04','2026-02-04 08:45:02','None','in-progress');
/*!40000 ALTER TABLE `daily_status` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `departments`
--

DROP TABLE IF EXISTS `departments`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `departments` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL,
  `description` text,
  `is_active` tinyint(1) DEFAULT '1',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `name` (`name`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `departments`
--

LOCK TABLES `departments` WRITE;
/*!40000 ALTER TABLE `departments` DISABLE KEYS */;
INSERT INTO `departments` VALUES (1,'Software','software development department',1,'2026-01-29 05:11:53'),(2,'HR','Human Resources',1,'2026-01-29 08:26:24'),(3,'Testing','testing ',0,'2026-01-29 10:32:56'),(4,'Testing ','Testing department',1,'2026-01-30 03:48:14'),(5,'hardware','hardware ',1,'2026-02-02 06:08:17');
/*!40000 ALTER TABLE `departments` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `notifications`
--

DROP TABLE IF EXISTS `notifications`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `notifications` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `title` varchar(150) DEFAULT NULL,
  `message` text,
  `type` enum('task','project','system') DEFAULT NULL,
  `is_read` tinyint(1) DEFAULT '0',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `user_id` (`user_id`),
  CONSTRAINT `notifications_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=13 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `notifications`
--

LOCK TABLES `notifications` WRITE;
/*!40000 ALTER TABLE `notifications` DISABLE KEYS */;
INSERT INTO `notifications` VALUES (4,22,'New Task Assigned','You have been assigned a new task: full stack',NULL,0,'2026-02-05 10:32:56'),(5,23,'New Task Assigned','You have been assigned a new task: web application',NULL,0,'2026-02-05 10:57:47'),(6,13,'Task Reassigned','You have been assigned a new task: full stack testing',NULL,0,'2026-02-05 11:09:20'),(7,22,'New Task Assigned','You have been assigned a new task: abcdefg',NULL,0,'2026-02-05 11:11:20'),(8,22,'Task Reassigned','You have been assigned a new task: lgj',NULL,0,'2026-02-05 11:49:43'),(9,13,'Task Reassigned','You have been assigned a new task: lgj',NULL,0,'2026-02-05 11:59:30'),(10,22,'Task Reassigned','You have been assigned a new task: lgj',NULL,0,'2026-02-05 12:00:04'),(11,22,'New Task Assigned','You have been assigned a new task: integration',NULL,0,'2026-02-05 12:32:56'),(12,24,'New Task Assigned','You have been assigned a new task: API Integration',NULL,0,'2026-02-06 06:41:46');
/*!40000 ALTER TABLE `notifications` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `project_members`
--

DROP TABLE IF EXISTS `project_members`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `project_members` (
  `id` int NOT NULL AUTO_INCREMENT,
  `project_id` int NOT NULL,
  `employee_id` int NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `project_id` (`project_id`,`employee_id`),
  KEY `employee_id` (`employee_id`),
  CONSTRAINT `project_members_ibfk_1` FOREIGN KEY (`project_id`) REFERENCES `projects` (`id`),
  CONSTRAINT `project_members_ibfk_2` FOREIGN KEY (`employee_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `project_members`
--

LOCK TABLES `project_members` WRITE;
/*!40000 ALTER TABLE `project_members` DISABLE KEYS */;
/*!40000 ALTER TABLE `project_members` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `projects`
--

DROP TABLE IF EXISTS `projects`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `projects` (
  `id` int NOT NULL AUTO_INCREMENT,
  `title` varchar(150) NOT NULL,
  `department_id` int NOT NULL,
  `status` enum('active','completed','on_hold') DEFAULT 'active',
  `start_date` date DEFAULT NULL,
  `end_date` date DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `progress` int DEFAULT '0',
  PRIMARY KEY (`id`),
  KEY `department_id` (`department_id`),
  CONSTRAINT `projects_ibfk_1` FOREIGN KEY (`department_id`) REFERENCES `departments` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `projects`
--

LOCK TABLES `projects` WRITE;
/*!40000 ALTER TABLE `projects` DISABLE KEYS */;
INSERT INTO `projects` VALUES (2,'Art Gallery ',2,'active','2026-01-24','2026-02-03','2026-01-29 10:33:26',50),(3,'Phptography Website',1,'completed','2024-01-19','2024-07-29','2026-01-29 12:28:16',42),(4,'Unit Testing',4,'on_hold','2026-02-01','2026-02-08','2026-01-30 03:52:45',0),(5,'chemito project management',1,'active','2026-02-02','2026-03-11','2026-02-02 05:46:41',21),(6,'abc',5,'on_hold','2026-02-04','2026-03-04','2026-02-02 09:24:33',0);
/*!40000 ALTER TABLE `projects` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `task_attachments`
--

DROP TABLE IF EXISTS `task_attachments`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `task_attachments` (
  `id` int NOT NULL AUTO_INCREMENT,
  `task_id` int NOT NULL,
  `uploaded_by` int NOT NULL,
  `file_name` varchar(255) NOT NULL,
  `file_path` varchar(255) NOT NULL,
  `file_type` varchar(50) DEFAULT NULL,
  `file_size` int DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `task_id` (`task_id`),
  KEY `uploaded_by` (`uploaded_by`),
  CONSTRAINT `task_attachments_ibfk_1` FOREIGN KEY (`task_id`) REFERENCES `tasks` (`id`) ON DELETE CASCADE,
  CONSTRAINT `task_attachments_ibfk_2` FOREIGN KEY (`uploaded_by`) REFERENCES `users` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `task_attachments`
--

LOCK TABLES `task_attachments` WRITE;
/*!40000 ALTER TABLE `task_attachments` DISABLE KEYS */;
/*!40000 ALTER TABLE `task_attachments` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `task_comments`
--

DROP TABLE IF EXISTS `task_comments`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `task_comments` (
  `id` int NOT NULL AUTO_INCREMENT,
  `task_id` int NOT NULL,
  `user_id` int NOT NULL,
  `comment` text NOT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `task_id` (`task_id`),
  KEY `user_id` (`user_id`),
  CONSTRAINT `task_comments_ibfk_1` FOREIGN KEY (`task_id`) REFERENCES `tasks` (`id`),
  CONSTRAINT `task_comments_ibfk_2` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=13 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `task_comments`
--

LOCK TABLES `task_comments` WRITE;
/*!40000 ALTER TABLE `task_comments` DISABLE KEYS */;
INSERT INTO `task_comments` VALUES (1,27,14,'task is done','2026-02-05 06:07:51'),(2,27,14,'i want to check is it works or not','2026-02-05 06:18:03'),(3,27,14,'i want to change employee','2026-02-05 06:20:40'),(4,22,14,'reassign to new employee','2026-02-05 06:22:03'),(5,10,14,'not completed','2026-02-05 06:28:36'),(6,31,21,'because it is too huge ','2026-02-05 10:36:12'),(7,31,14,'she completed her task','2026-02-05 11:08:48'),(8,31,14,'i want to re verify task','2026-02-05 11:09:20'),(9,31,14,'today she is not come ','2026-02-05 11:10:38'),(10,10,21,'she is busy','2026-02-05 11:49:43'),(11,10,21,'she is not present today','2026-02-05 11:59:30'),(12,10,21,'prachi is present today','2026-02-05 12:00:04');
/*!40000 ALTER TABLE `task_comments` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `task_history`
--

DROP TABLE IF EXISTS `task_history`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `task_history` (
  `id` int NOT NULL AUTO_INCREMENT,
  `task_id` int NOT NULL,
  `changed_by` int NOT NULL,
  `field_name` varchar(50) NOT NULL,
  `old_value` varchar(255) DEFAULT NULL,
  `new_value` varchar(255) DEFAULT NULL,
  `status` enum('todo','in_progress','completed','failed') DEFAULT NULL,
  `changed_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `task_id` (`task_id`),
  KEY `changed_by` (`changed_by`),
  CONSTRAINT `task_history_ibfk_1` FOREIGN KEY (`task_id`) REFERENCES `tasks` (`id`),
  CONSTRAINT `task_history_ibfk_2` FOREIGN KEY (`changed_by`) REFERENCES `users` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `task_history`
--

LOCK TABLES `task_history` WRITE;
/*!40000 ALTER TABLE `task_history` DISABLE KEYS */;
/*!40000 ALTER TABLE `task_history` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `tasks`
--

DROP TABLE IF EXISTS `tasks`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `tasks` (
  `id` int NOT NULL AUTO_INCREMENT,
  `project_id` int NOT NULL,
  `title` varchar(150) NOT NULL,
  `description` text,
  `assigned_to` int NOT NULL,
  `assigned_by` int NOT NULL,
  `assigned_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `status` enum('todo','in-progress','completed') NOT NULL DEFAULT 'todo',
  `priority` enum('low','medium','high') DEFAULT 'medium',
  `due_date` date DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `is_active` tinyint(1) DEFAULT '1',
  `attachment` varchar(255) DEFAULT NULL,
  `progress` int DEFAULT '0',
  `department_id` int DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `project_id` (`project_id`),
  KEY `assigned_to` (`assigned_to`),
  KEY `assigned_by` (`assigned_by`),
  CONSTRAINT `tasks_ibfk_1` FOREIGN KEY (`project_id`) REFERENCES `projects` (`id`) ON DELETE CASCADE,
  CONSTRAINT `tasks_ibfk_2` FOREIGN KEY (`assigned_to`) REFERENCES `users` (`id`),
  CONSTRAINT `tasks_ibfk_3` FOREIGN KEY (`assigned_by`) REFERENCES `users` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=36 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `tasks`
--

LOCK TABLES `tasks` WRITE;
/*!40000 ALTER TABLE `tasks` DISABLE KEYS */;
INSERT INTO `tasks` VALUES (10,4,'lgj','it is too huge project',22,14,'2026-02-02 12:14:20','todo','low','2026-02-08','2026-02-02 12:14:20','2026-02-05 12:00:04',1,NULL,0,NULL),(14,5,'poiute','',10,18,'2026-02-03 05:02:48','todo','medium','2026-02-10','2026-02-03 05:02:48','2026-02-06 08:56:10',1,NULL,32,1),(15,3,'asdfg','',10,18,'2026-02-03 05:16:28','in-progress','low','2026-02-04','2026-02-03 05:16:28','2026-02-06 08:56:10',1,NULL,63,1),(19,4,'gfgh','',1,14,'2026-02-03 05:29:53','completed','low','2026-02-11','2026-02-03 05:29:53','2026-02-06 08:41:29',1,NULL,100,NULL),(20,3,'qscvb','',10,18,'2026-02-03 05:36:25','completed','high','2026-02-25','2026-02-03 05:36:25','2026-02-06 08:56:10',1,NULL,20,1),(21,4,'swer','',1,14,'2026-02-03 06:30:50','completed','medium','2026-03-04','2026-02-03 06:30:50','2026-02-06 08:41:29',1,NULL,100,NULL),(22,4,'frontend','',1,14,'2026-02-05 05:02:32','in-progress','medium','2026-02-25','2026-02-05 05:02:32','2026-02-06 08:41:29',1,NULL,50,NULL),(23,4,'database','',13,14,'2026-02-05 05:04:00','completed','high','2026-02-03','2026-02-05 05:04:00','2026-02-06 08:41:29',1,NULL,100,NULL),(27,4,'application','same',13,14,'2026-02-05 06:07:34','completed','medium','2026-02-02','2026-02-05 06:07:34','2026-02-06 08:41:29',1,NULL,100,NULL),(31,4,'full stack testing','',13,21,'2026-02-05 10:32:55','completed','medium','2026-02-20','2026-02-05 10:32:55','2026-02-06 08:41:29',1,NULL,100,NULL),(32,2,'web application','',23,12,'2026-02-05 10:57:47','todo','medium','2026-02-12','2026-02-05 10:57:47','2026-02-05 10:57:47',1,NULL,0,NULL),(33,4,'abcdefg','',22,14,'2026-02-05 11:11:20','in-progress','medium','2026-02-05','2026-02-05 11:11:20','2026-02-06 08:41:29',1,NULL,50,NULL),(34,4,'integration','do this task',22,21,'2026-02-05 12:32:56','todo','medium','2026-02-06','2026-02-05 12:32:56','2026-02-05 12:32:56',1,NULL,0,NULL),(35,5,'API Integration','Api integration',24,18,'2026-02-06 06:41:46','todo','medium','2026-02-18','2026-02-06 06:41:46','2026-02-06 08:56:10',1,NULL,9,1);
/*!40000 ALTER TABLE `tasks` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL,
  `email` varchar(100) NOT NULL,
  `mobile` varchar(15) NOT NULL,
  `password` varchar(255) DEFAULT NULL,
  `password_set` tinyint(1) DEFAULT '0',
  `password_token` varchar(255) DEFAULT NULL,
  `token_expires` datetime DEFAULT NULL,
  `role` enum('admin','manager','employee') NOT NULL,
  `department_id` int DEFAULT NULL,
  `is_active` tinyint(1) DEFAULT '1',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `is_deleted` tinyint(1) DEFAULT '0',
  `login_count` int DEFAULT '0',
  `avatar` text,
  PRIMARY KEY (`id`),
  UNIQUE KEY `email` (`email`),
  UNIQUE KEY `mobile` (`mobile`),
  KEY `department_id` (`department_id`),
  CONSTRAINT `users_ibfk_1` FOREIGN KEY (`department_id`) REFERENCES `departments` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=25 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES (1,'tejal','teju@gmail.com','1234567890','$2b$10$IAm6/lw.LFjwoc4bDfot3ug3elUl3I8A9yVH8a1fg7xWR4KvSUnJO',1,NULL,NULL,'employee',4,1,'2026-01-29 09:18:20',0,2,NULL),(2,'manali','manu@gmail.com','9087654321',NULL,0,'75c4ab5788b16492d50897ac8884bf4854da2daf8b4f09b200980bd8526f517c','2026-01-30 15:11:16','employee',2,1,'2026-01-29 09:41:16',0,0,NULL),(4,'Nikhil','nikhil@gmail.com','9765932099',NULL,0,'b7cf60598bb73e32f47dbe1f7481b2b8a425be9c1a9f9513b9f792de94ff92ff','2026-01-30 15:58:53','employee',2,1,'2026-01-29 10:28:53',1,0,NULL),(10,'manju','manju@gmail.com','9986472342','$2b$10$jW65ZNx7DGzOBdko5P7zPOBAx1b7Pmvafv0KTFA/lk8f9lqgIcPRu',1,NULL,NULL,'employee',1,1,'2026-01-29 11:00:50',0,6,NULL),(11,'Virat','virat@gmail.com','1806180302',NULL,0,'3a9adb1167a3e8ff8efaf1ad1aacf2b0dfc8e5c9e3c4642c11e5b6ac86925c85','2026-01-30 16:41:40','manager',1,1,'2026-01-29 11:11:40',0,0,NULL),(12,'alok','alok@gmail.com','9423235022','$2b$10$1Csgq8IFXXIyNCgmbN8l0OfZEJ.u/mFqBBhpD/IlnpgZpPx00V73m',1,NULL,NULL,'manager',2,1,'2026-01-29 11:21:48',0,0,NULL),(13,'Pratiksha','pratu@gmail.com','9845723518','$2b$10$JhlopQ6wuvgRDjgqasOK4Oue4w9jiWVHjZ6pZPlBnDhK6mNsBNwoW',1,NULL,NULL,'employee',4,1,'2026-01-30 03:49:44',0,0,NULL),(14,'Virat','virushka@gmail.com','6456837627','$2b$10$XjpHWtT/lU7Hmqei8Su4aOFCz7tjwJqjWHjEkHS5no54IucnMV/Fe',1,NULL,NULL,'manager',4,1,'2026-01-30 03:51:32',0,1,NULL),(15,'Admin','admin@gmail.com','1234567892','$2b$10$orwntMEqZWUZ5Qhh/6IEeOpLoGIwr20yoDrL86.N5964ChasnwGmC',1,NULL,NULL,'admin',NULL,1,'2026-01-30 04:27:47',0,0,NULL),(17,'pooja','pooja@gmail.com','9695949392',NULL,0,'3aa4e6475c9807a04db2c0d41fcbda8089a2f2c88d02104910c1201abded6641','2026-02-03 14:50:22','manager',5,1,'2026-02-02 09:20:22',0,0,NULL),(18,'Prachi','prachi@gmail.com','7774033057','$2b$10$ezjGvgfzoCZZ1nhlW/xYbuT7x8Dc9Uz6/t86ZTKwZ94PJ/nxU5io6',1,NULL,NULL,'manager',1,1,'2026-02-02 10:18:52',0,9,NULL),(21,'Gayatri','gayatriss1803@gmail.com','9175285837','$2b$10$6WPrgkQN2fVewfuRBtJZDOUSezz1YavTtjJxljFjuuCsgrSyps026',1,NULL,NULL,'manager',4,1,'2026-02-05 10:19:29',0,1,NULL),(22,'prachi bhopale','prachibhopale0203@gmail.com','6006237723','$2b$10$SE7OyHVGwll1VSHkKftASOdL.vvpZI9/XXuL87B0sH.5hbx2/24nS',1,NULL,NULL,'employee',4,1,'2026-02-05 10:20:20',0,4,NULL),(23,'prachi','prachibhopale2113@gmail.com','6644553322',NULL,0,'ff868ccafd8c9889d29b3d69352303f5210590256a5c3c033af6474128070254','2026-02-06 16:26:12','employee',2,1,'2026-02-05 10:56:11',0,0,NULL),(24,'Alok Pardeshi','avpardeshi2003@gmail.com','9876594321','$2b$10$JIZTDaTiPPcQoKdddf4jFOoSI7/nfpkhUoxq/S6ISQCvvZ.33vDtO',1,NULL,NULL,'employee',1,1,'2026-02-06 06:38:45',0,1,NULL);
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-02-06 17:56:30
