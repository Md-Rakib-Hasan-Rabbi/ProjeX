-- MySQL dump 10.13  Distrib 8.0.42, for Win64 (x86_64)
--
-- Host: localhost    Database: projex_db
-- ------------------------------------------------------
-- Server version	8.0.42

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `api_chatmessage`
--

DROP TABLE IF EXISTS `api_chatmessage`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `api_chatmessage` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `message` longtext NOT NULL,
  `created_at` datetime(6) NOT NULL,
  `project_id` bigint NOT NULL,
  `user_id` int NOT NULL,
  PRIMARY KEY (`id`),
  KEY `api_chatmessage_project_id_2c937078_fk_api_project_id` (`project_id`),
  KEY `api_chatmessage_user_id_f447108a_fk_auth_user_id` (`user_id`),
  CONSTRAINT `api_chatmessage_project_id_2c937078_fk_api_project_id` FOREIGN KEY (`project_id`) REFERENCES `api_project` (`id`),
  CONSTRAINT `api_chatmessage_user_id_f447108a_fk_auth_user_id` FOREIGN KEY (`user_id`) REFERENCES `auth_user` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=12 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `api_chatmessage`
--

LOCK TABLES `api_chatmessage` WRITE;
/*!40000 ALTER TABLE `api_chatmessage` DISABLE KEYS */;
INSERT INTO `api_chatmessage` VALUES (1,'Hi guys','2025-10-12 19:26:27.517814',1,3),(2,'Ki obostha, Rakib?','2025-10-12 19:27:38.975201',1,1),(3,'Eito boss bhaloi.. Project na korle hoy na?','2025-10-12 19:40:50.853171',1,3),(4,'Hello','2025-10-13 16:39:16.261762',2,1),(5,'Hey','2025-10-14 19:49:48.231047',1,3),(6,'Hi','2025-10-15 18:01:33.413347',1,1),(7,'hello','2025-10-15 18:09:14.884465',1,3),(8,'Hello','2025-10-18 19:54:57.316094',4,1),(9,'Hi','2025-10-18 19:55:11.411029',3,1),(10,'Wassup','2025-10-18 19:55:26.363501',1,1),(11,'hi','2025-10-18 20:05:46.458016',9,5);
/*!40000 ALTER TABLE `api_chatmessage` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `api_member`
--

DROP TABLE IF EXISTS `api_member`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `api_member` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `role` varchar(20) NOT NULL,
  `user_id` int NOT NULL,
  `project_id` bigint NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `api_member_user_id_project_id_7838659d_uniq` (`user_id`,`project_id`),
  KEY `api_member_project_id_4e8549b3_fk_api_project_id` (`project_id`),
  CONSTRAINT `api_member_project_id_4e8549b3_fk_api_project_id` FOREIGN KEY (`project_id`) REFERENCES `api_project` (`id`),
  CONSTRAINT `api_member_user_id_90620086_fk_auth_user_id` FOREIGN KEY (`user_id`) REFERENCES `auth_user` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=23 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `api_member`
--

LOCK TABLES `api_member` WRITE;
/*!40000 ALTER TABLE `api_member` DISABLE KEYS */;
INSERT INTO `api_member` VALUES (1,'Admin',1,1),(2,'Admin',1,2),(3,'Admin',1,3),(4,'Member',3,1),(5,'Admin',3,4),(6,'Admin',1,5),(7,'Member',3,5),(8,'Member',1,4),(10,'Member',5,3),(11,'Member',4,2),(12,'Member',5,2),(13,'Member',4,1),(14,'Admin',3,7),(15,'Member',5,7),(16,'Designer',5,1),(19,'Admin',5,9),(20,'Developer',4,9),(21,'Designer',3,9),(22,'Designer',1,9);
/*!40000 ALTER TABLE `api_member` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `api_memberrating`
--

DROP TABLE IF EXISTS `api_memberrating`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `api_memberrating` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `score` smallint unsigned NOT NULL,
  `comment` longtext NOT NULL,
  `created_at` datetime(6) NOT NULL,
  `member_id` bigint NOT NULL,
  `project_id` bigint NOT NULL,
  `rater_id` int NOT NULL,
  PRIMARY KEY (`id`),
  KEY `api_memberrating_member_id_95829b6a_fk_api_member_id` (`member_id`),
  KEY `api_memberrating_project_id_b24b4060_fk_api_project_id` (`project_id`),
  KEY `api_memberrating_rater_id_7ea3bfb2_fk_auth_user_id` (`rater_id`),
  CONSTRAINT `api_memberrating_member_id_95829b6a_fk_api_member_id` FOREIGN KEY (`member_id`) REFERENCES `api_member` (`id`),
  CONSTRAINT `api_memberrating_project_id_b24b4060_fk_api_project_id` FOREIGN KEY (`project_id`) REFERENCES `api_project` (`id`),
  CONSTRAINT `api_memberrating_rater_id_7ea3bfb2_fk_auth_user_id` FOREIGN KEY (`rater_id`) REFERENCES `auth_user` (`id`),
  CONSTRAINT `api_memberrating_chk_1` CHECK ((`score` >= 0))
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `api_memberrating`
--

LOCK TABLES `api_memberrating` WRITE;
/*!40000 ALTER TABLE `api_memberrating` DISABLE KEYS */;
INSERT INTO `api_memberrating` VALUES (1,4,'You Suck','2025-10-14 20:39:33.323593',4,1,1),(2,3,'What does your face want? -> My Fist','2025-10-14 20:40:38.997017',13,1,1),(3,1,'','2025-10-18 20:13:07.966489',1,1,1);
/*!40000 ALTER TABLE `api_memberrating` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `api_project`
--

DROP TABLE IF EXISTS `api_project`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `api_project` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `name` varchar(255) NOT NULL,
  `project_type` varchar(100) NOT NULL,
  `created_at` datetime(6) NOT NULL,
  `created_by_id` int NOT NULL,
  `end_date` date DEFAULT NULL,
  `start_date` date DEFAULT NULL,
  `figma_link` varchar(500) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `api_project_created_by_id_a4943add_fk_auth_user_id` (`created_by_id`),
  CONSTRAINT `api_project_created_by_id_a4943add_fk_auth_user_id` FOREIGN KEY (`created_by_id`) REFERENCES `auth_user` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `api_project`
--

LOCK TABLES `api_project` WRITE;
/*!40000 ALTER TABLE `api_project` DISABLE KEYS */;
INSERT INTO `api_project` VALUES (1,'ProjeX','Project Management Tool - Jira clone','2025-09-30 07:44:49.185046',1,'2025-10-23','2025-10-01',NULL),(2,'FindMe','Safety Web Application','2025-09-30 07:45:15.758497',1,'2025-10-17','2025-10-02',NULL),(3,'Bankify','Mobile Banking App','2025-09-30 07:45:31.452927',1,NULL,NULL,NULL),(4,'Safar','Ride Sharing App','2025-09-30 09:54:08.061566',3,NULL,NULL,NULL),(5,'Spank Asif','Spanking','2025-10-01 15:07:10.924891',1,NULL,NULL,NULL),(7,'11','22','2025-10-13 17:37:04.070506',3,NULL,NULL,NULL),(9,'Modullar braille','Electronics project 2','2025-10-18 20:05:30.655534',5,NULL,NULL,NULL);
/*!40000 ALTER TABLE `api_project` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `api_task`
--

DROP TABLE IF EXISTS `api_task`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `api_task` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `title` varchar(255) NOT NULL,
  `status` varchar(20) NOT NULL,
  `start_date` date DEFAULT NULL,
  `due_date` date DEFAULT NULL,
  `project_id` bigint NOT NULL,
  `description` longtext,
  `priority` varchar(10) NOT NULL,
  `completed_at` datetime(6) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `api_task_project_id_8e1d0a15_fk_api_project_id` (`project_id`),
  CONSTRAINT `api_task_project_id_8e1d0a15_fk_api_project_id` FOREIGN KEY (`project_id`) REFERENCES `api_project` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=14 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `api_task`
--

LOCK TABLES `api_task` WRITE;
/*!40000 ALTER TABLE `api_task` DISABLE KEYS */;
INSERT INTO `api_task` VALUES (1,'Do the MyTasks section UI','Done',NULL,'2025-10-03',1,'','medium','2025-10-18 19:44:17.202553'),(2,'Build full frontend','Done',NULL,'2025-10-10',4,'test description','medium','2025-10-14 20:28:18.037850'),(3,'Build the backend','Done',NULL,'2025-10-08',1,'Backend with NodeJS','medium','2025-10-18 20:12:18.174048'),(4,'Spank 5 times','Done',NULL,'2025-10-21',5,'Spanking','high','2025-10-14 20:28:18.037850'),(5,'connect database','Done',NULL,'2025-10-15',2,'','medium','2025-10-18 20:12:49.244910'),(6,'Design chatsystem','To Do',NULL,'2026-10-23',3,'','medium',NULL),(7,'Add GPS','To Do',NULL,'2025-10-15',2,'','medium',NULL),(8,'r567','In Progress',NULL,'2025-10-24',7,'hjk','medium',NULL),(9,'Fix Chat system error','Done',NULL,'2025-10-16',1,'Socket problem(Need to be fixed).','medium','2025-10-18 20:12:16.764015'),(12,'3D design','Done',NULL,'2025-10-20',9,'','medium','2025-10-18 20:12:52.908598'),(13,'Debugging','To Do',NULL,'2025-10-21',9,'','high',NULL);
/*!40000 ALTER TABLE `api_task` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `api_task_assignees`
--

DROP TABLE IF EXISTS `api_task_assignees`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `api_task_assignees` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `task_id` bigint NOT NULL,
  `user_id` int NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `api_task_assignees_task_id_user_id_a35a221e_uniq` (`task_id`,`user_id`),
  KEY `api_task_assignees_user_id_a22d7ced_fk_auth_user_id` (`user_id`),
  CONSTRAINT `api_task_assignees_task_id_692b56f6_fk_api_task_id` FOREIGN KEY (`task_id`) REFERENCES `api_task` (`id`),
  CONSTRAINT `api_task_assignees_user_id_a22d7ced_fk_auth_user_id` FOREIGN KEY (`user_id`) REFERENCES `auth_user` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=17 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `api_task_assignees`
--

LOCK TABLES `api_task_assignees` WRITE;
/*!40000 ALTER TABLE `api_task_assignees` DISABLE KEYS */;
INSERT INTO `api_task_assignees` VALUES (1,1,3),(2,2,3),(9,3,1),(4,4,3),(5,5,1),(7,6,5),(8,7,4),(10,8,5),(11,9,1),(14,12,1),(16,13,3);
/*!40000 ALTER TABLE `api_task_assignees` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `api_userprofile`
--

DROP TABLE IF EXISTS `api_userprofile`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `api_userprofile` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `phone_number` varchar(15) NOT NULL,
  `user_id` int NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `user_id` (`user_id`),
  CONSTRAINT `api_userprofile_user_id_5a1c1c92_fk_auth_user_id` FOREIGN KEY (`user_id`) REFERENCES `auth_user` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `api_userprofile`
--

LOCK TABLES `api_userprofile` WRITE;
/*!40000 ALTER TABLE `api_userprofile` DISABLE KEYS */;
INSERT INTO `api_userprofile` VALUES (1,'01631457128',8);
/*!40000 ALTER TABLE `api_userprofile` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `auth_group`
--

DROP TABLE IF EXISTS `auth_group`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `auth_group` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(150) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `name` (`name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `auth_group`
--

LOCK TABLES `auth_group` WRITE;
/*!40000 ALTER TABLE `auth_group` DISABLE KEYS */;
/*!40000 ALTER TABLE `auth_group` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `auth_group_permissions`
--

DROP TABLE IF EXISTS `auth_group_permissions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `auth_group_permissions` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `group_id` int NOT NULL,
  `permission_id` int NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `auth_group_permissions_group_id_permission_id_0cd325b0_uniq` (`group_id`,`permission_id`),
  KEY `auth_group_permissio_permission_id_84c5c92e_fk_auth_perm` (`permission_id`),
  CONSTRAINT `auth_group_permissio_permission_id_84c5c92e_fk_auth_perm` FOREIGN KEY (`permission_id`) REFERENCES `auth_permission` (`id`),
  CONSTRAINT `auth_group_permissions_group_id_b120cbf9_fk_auth_group_id` FOREIGN KEY (`group_id`) REFERENCES `auth_group` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `auth_group_permissions`
--

LOCK TABLES `auth_group_permissions` WRITE;
/*!40000 ALTER TABLE `auth_group_permissions` DISABLE KEYS */;
/*!40000 ALTER TABLE `auth_group_permissions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `auth_permission`
--

DROP TABLE IF EXISTS `auth_permission`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `auth_permission` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(255) NOT NULL,
  `content_type_id` int NOT NULL,
  `codename` varchar(100) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `auth_permission_content_type_id_codename_01ab375a_uniq` (`content_type_id`,`codename`),
  CONSTRAINT `auth_permission_content_type_id_2f476e4b_fk_django_co` FOREIGN KEY (`content_type_id`) REFERENCES `django_content_type` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=57 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `auth_permission`
--

LOCK TABLES `auth_permission` WRITE;
/*!40000 ALTER TABLE `auth_permission` DISABLE KEYS */;
INSERT INTO `auth_permission` VALUES (1,'Can add log entry',1,'add_logentry'),(2,'Can change log entry',1,'change_logentry'),(3,'Can delete log entry',1,'delete_logentry'),(4,'Can view log entry',1,'view_logentry'),(5,'Can add permission',2,'add_permission'),(6,'Can change permission',2,'change_permission'),(7,'Can delete permission',2,'delete_permission'),(8,'Can view permission',2,'view_permission'),(9,'Can add group',3,'add_group'),(10,'Can change group',3,'change_group'),(11,'Can delete group',3,'delete_group'),(12,'Can view group',3,'view_group'),(13,'Can add user',4,'add_user'),(14,'Can change user',4,'change_user'),(15,'Can delete user',4,'delete_user'),(16,'Can view user',4,'view_user'),(17,'Can add content type',5,'add_contenttype'),(18,'Can change content type',5,'change_contenttype'),(19,'Can delete content type',5,'delete_contenttype'),(20,'Can view content type',5,'view_contenttype'),(21,'Can add session',6,'add_session'),(22,'Can change session',6,'change_session'),(23,'Can delete session',6,'delete_session'),(24,'Can view session',6,'view_session'),(25,'Can add Token',7,'add_token'),(26,'Can change Token',7,'change_token'),(27,'Can delete Token',7,'delete_token'),(28,'Can view Token',7,'view_token'),(29,'Can add Token',8,'add_tokenproxy'),(30,'Can change Token',8,'change_tokenproxy'),(31,'Can delete Token',8,'delete_tokenproxy'),(32,'Can view Token',8,'view_tokenproxy'),(33,'Can add project',9,'add_project'),(34,'Can change project',9,'change_project'),(35,'Can delete project',9,'delete_project'),(36,'Can view project',9,'view_project'),(37,'Can add member',10,'add_member'),(38,'Can change member',10,'change_member'),(39,'Can delete member',10,'delete_member'),(40,'Can view member',10,'view_member'),(41,'Can add task',11,'add_task'),(42,'Can change task',11,'change_task'),(43,'Can delete task',11,'delete_task'),(44,'Can view task',11,'view_task'),(45,'Can add chat message',12,'add_chatmessage'),(46,'Can change chat message',12,'change_chatmessage'),(47,'Can delete chat message',12,'delete_chatmessage'),(48,'Can view chat message',12,'view_chatmessage'),(49,'Can add member rating',13,'add_memberrating'),(50,'Can change member rating',13,'change_memberrating'),(51,'Can delete member rating',13,'delete_memberrating'),(52,'Can view member rating',13,'view_memberrating'),(53,'Can add user profile',14,'add_userprofile'),(54,'Can change user profile',14,'change_userprofile'),(55,'Can delete user profile',14,'delete_userprofile'),(56,'Can view user profile',14,'view_userprofile');
/*!40000 ALTER TABLE `auth_permission` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `auth_user`
--

DROP TABLE IF EXISTS `auth_user`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `auth_user` (
  `id` int NOT NULL AUTO_INCREMENT,
  `password` varchar(128) NOT NULL,
  `last_login` datetime(6) DEFAULT NULL,
  `is_superuser` tinyint(1) NOT NULL,
  `username` varchar(150) NOT NULL,
  `first_name` varchar(150) NOT NULL,
  `last_name` varchar(150) NOT NULL,
  `email` varchar(254) NOT NULL,
  `is_staff` tinyint(1) NOT NULL,
  `is_active` tinyint(1) NOT NULL,
  `date_joined` datetime(6) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `username` (`username`)
) ENGINE=InnoDB AUTO_INCREMENT=12 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `auth_user`
--

LOCK TABLES `auth_user` WRITE;
/*!40000 ALTER TABLE `auth_user` DISABLE KEYS */;
INSERT INTO `auth_user` VALUES (1,'pbkdf2_sha256$1000000$GM3iQcQD0DFAhE4j678Tiu$QcLw1mMJtblyKJdAjIUxd9Ga/WRz8SxE25Dbyefv8IU=',NULL,1,'Borno','','','borno@gmail.com',1,1,'2025-09-29 16:37:37.238344'),(2,'pbkdf2_sha256$1000000$AfQssPBn77iInMTwLecGal$2t72dOJQz0i2ofNMyIPzC/lcPb6ECbkcIu/TULXc6Zo=',NULL,0,'test','','','test@gmail.com',0,1,'2025-09-30 06:29:32.300177'),(3,'pbkdf2_sha256$1000000$J0g7Wje4pmbMhpEX4EJzHH$DYbGoqD6ggWKIcSeo5oMd2g0uoYZJRcXNAOTMkMrlCQ=',NULL,0,'Rakib','','','rakib@gmail.com',0,1,'2025-09-30 08:48:20.354161'),(4,'pbkdf2_sha256$1000000$QSsfU25Bh7kyYTHRPAeTuo$dK2/zqifDp7jS+T6PAaCoB3TawDb1hR+IzRa4nbIJ6c=',NULL,0,'Talha','','','talha@gmail.com',0,1,'2025-10-06 09:22:30.855348'),(5,'pbkdf2_sha256$1000000$ZGM4eSXfHS7orNRzOht6Es$/JuLEjiEnAQdXri690PX0SFhYonhJfOqcZZukj6O8tM=',NULL,0,'Ena','','','ena@gmail.com',0,1,'2025-10-06 09:24:15.527769'),(6,'pbkdf2_sha256$1000000$EDkMa8UZYtawEknMRiHwf1$4F45S0yFAYcQ0zJGiIBnvwh6K6CthdMhfcXYow6ALQE=',NULL,0,'yeol_set','','','yeol_set@gmail.com',0,1,'2025-10-06 10:29:52.988238'),(7,'pbkdf2_sha256$1000000$hlgI58sWKATsjwe0k5Kak9$AmYRel6TT7u+p1kc/95cl0tQGydNX/FpcXzqx2hKvvk=',NULL,0,'cortex','Mr','Cortex','cortex@gmail.com',0,1,'2025-10-15 17:22:48.297427'),(8,'pbkdf2_sha256$1000000$nXpgqfxkBR6YNIRmREKUy5$96TfiMao0bdZuRwKcK7EaSV1CFjIY0rOaBKJVaATL5Q=',NULL,0,'cortex12','Mr','cortex','cortex@gmail.com',0,1,'2025-10-15 17:41:05.468043'),(9,'pbkdf2_sha256$1000000$ScdBRQD7suBnrcrxMY8suI$EBp2w5rdJMgfZOY19d8tC9vP40sMD+9MUkufQXRSxSE=',NULL,0,'cortex1','mr','cortex','cortex@gmail.com',0,1,'2025-10-15 17:57:04.571377'),(10,'pbkdf2_sha256$1000000$A2LaPz5eljdvjIvK0DBjUu$ODAUBGUcuVDLp7cW1Xl6YMa6q38AleQHsfDmveUQl/k=',NULL,0,'yeolset','Yeol','set','ena@gmail.com',0,1,'2025-10-18 20:03:49.943138');
/*!40000 ALTER TABLE `auth_user` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `auth_user_groups`
--

DROP TABLE IF EXISTS `auth_user_groups`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `auth_user_groups` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `group_id` int NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `auth_user_groups_user_id_group_id_94350c0c_uniq` (`user_id`,`group_id`),
  KEY `auth_user_groups_group_id_97559544_fk_auth_group_id` (`group_id`),
  CONSTRAINT `auth_user_groups_group_id_97559544_fk_auth_group_id` FOREIGN KEY (`group_id`) REFERENCES `auth_group` (`id`),
  CONSTRAINT `auth_user_groups_user_id_6a12ed8b_fk_auth_user_id` FOREIGN KEY (`user_id`) REFERENCES `auth_user` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `auth_user_groups`
--

LOCK TABLES `auth_user_groups` WRITE;
/*!40000 ALTER TABLE `auth_user_groups` DISABLE KEYS */;
/*!40000 ALTER TABLE `auth_user_groups` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `auth_user_user_permissions`
--

DROP TABLE IF EXISTS `auth_user_user_permissions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `auth_user_user_permissions` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `permission_id` int NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `auth_user_user_permissions_user_id_permission_id_14a6b632_uniq` (`user_id`,`permission_id`),
  KEY `auth_user_user_permi_permission_id_1fbb5f2c_fk_auth_perm` (`permission_id`),
  CONSTRAINT `auth_user_user_permi_permission_id_1fbb5f2c_fk_auth_perm` FOREIGN KEY (`permission_id`) REFERENCES `auth_permission` (`id`),
  CONSTRAINT `auth_user_user_permissions_user_id_a95ead1b_fk_auth_user_id` FOREIGN KEY (`user_id`) REFERENCES `auth_user` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `auth_user_user_permissions`
--

LOCK TABLES `auth_user_user_permissions` WRITE;
/*!40000 ALTER TABLE `auth_user_user_permissions` DISABLE KEYS */;
/*!40000 ALTER TABLE `auth_user_user_permissions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `authtoken_token`
--

DROP TABLE IF EXISTS `authtoken_token`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `authtoken_token` (
  `key` varchar(40) NOT NULL,
  `created` datetime(6) NOT NULL,
  `user_id` int NOT NULL,
  PRIMARY KEY (`key`),
  UNIQUE KEY `user_id` (`user_id`),
  CONSTRAINT `authtoken_token_user_id_35299eff_fk_auth_user_id` FOREIGN KEY (`user_id`) REFERENCES `auth_user` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `authtoken_token`
--

LOCK TABLES `authtoken_token` WRITE;
/*!40000 ALTER TABLE `authtoken_token` DISABLE KEYS */;
INSERT INTO `authtoken_token` VALUES ('4095d79d0fa82bcf058589fdf022b9dc1aee72e3','2025-10-15 17:57:05.772389',9),('7a132f7bf0885d5d9ce92b5874f35bcb87dac69c','2025-10-06 09:24:15.854803',5),('b32f3f0953f17a4a2a1dd47849fce0a2ab4ee147','2025-09-30 06:29:34.730537',2),('b62208af8443f3cc4c927cd2a84e2f4243d22ff7','2025-10-15 17:41:06.931849',8),('c1fd2f6abca7ec6ed22979d9819a5b85dac6a190','2025-10-06 09:22:31.325569',4),('cc085bdf45277f6359d0bf92b36451e2453e8443','2025-09-30 08:48:21.872830',3),('ce0937ea9db3b9a2fdd7654e7b056b41a6c64a07','2025-10-18 20:03:51.378269',10),('d9ae72559b3498ea50367073d3099437c179d0cd','2025-10-06 10:29:53.530679',6),('e35d188abd20a26fc79c89f3f4e1b62293755462','2025-09-29 16:37:40.727419',1);
/*!40000 ALTER TABLE `authtoken_token` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `django_admin_log`
--

DROP TABLE IF EXISTS `django_admin_log`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `django_admin_log` (
  `id` int NOT NULL AUTO_INCREMENT,
  `action_time` datetime(6) NOT NULL,
  `object_id` longtext,
  `object_repr` varchar(200) NOT NULL,
  `action_flag` smallint unsigned NOT NULL,
  `change_message` longtext NOT NULL,
  `content_type_id` int DEFAULT NULL,
  `user_id` int NOT NULL,
  PRIMARY KEY (`id`),
  KEY `django_admin_log_content_type_id_c4bce8eb_fk_django_co` (`content_type_id`),
  KEY `django_admin_log_user_id_c564eba6_fk_auth_user_id` (`user_id`),
  CONSTRAINT `django_admin_log_content_type_id_c4bce8eb_fk_django_co` FOREIGN KEY (`content_type_id`) REFERENCES `django_content_type` (`id`),
  CONSTRAINT `django_admin_log_user_id_c564eba6_fk_auth_user_id` FOREIGN KEY (`user_id`) REFERENCES `auth_user` (`id`),
  CONSTRAINT `django_admin_log_chk_1` CHECK ((`action_flag` >= 0))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `django_admin_log`
--

LOCK TABLES `django_admin_log` WRITE;
/*!40000 ALTER TABLE `django_admin_log` DISABLE KEYS */;
/*!40000 ALTER TABLE `django_admin_log` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `django_content_type`
--

DROP TABLE IF EXISTS `django_content_type`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `django_content_type` (
  `id` int NOT NULL AUTO_INCREMENT,
  `app_label` varchar(100) NOT NULL,
  `model` varchar(100) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `django_content_type_app_label_model_76bd3d3b_uniq` (`app_label`,`model`)
) ENGINE=InnoDB AUTO_INCREMENT=15 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `django_content_type`
--

LOCK TABLES `django_content_type` WRITE;
/*!40000 ALTER TABLE `django_content_type` DISABLE KEYS */;
INSERT INTO `django_content_type` VALUES (1,'admin','logentry'),(12,'api','chatmessage'),(10,'api','member'),(13,'api','memberrating'),(9,'api','project'),(11,'api','task'),(14,'api','userprofile'),(3,'auth','group'),(2,'auth','permission'),(4,'auth','user'),(7,'authtoken','token'),(8,'authtoken','tokenproxy'),(5,'contenttypes','contenttype'),(6,'sessions','session');
/*!40000 ALTER TABLE `django_content_type` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `django_migrations`
--

DROP TABLE IF EXISTS `django_migrations`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `django_migrations` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `app` varchar(255) NOT NULL,
  `name` varchar(255) NOT NULL,
  `applied` datetime(6) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=33 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `django_migrations`
--

LOCK TABLES `django_migrations` WRITE;
/*!40000 ALTER TABLE `django_migrations` DISABLE KEYS */;
INSERT INTO `django_migrations` VALUES (1,'contenttypes','0001_initial','2025-09-29 15:58:43.872273'),(2,'auth','0001_initial','2025-09-29 15:58:45.357805'),(3,'admin','0001_initial','2025-09-29 15:58:45.782981'),(4,'admin','0002_logentry_remove_auto_add','2025-09-29 15:58:45.801455'),(5,'admin','0003_logentry_add_action_flag_choices','2025-09-29 15:58:45.830488'),(6,'contenttypes','0002_remove_content_type_name','2025-09-29 15:58:46.311163'),(7,'auth','0002_alter_permission_name_max_length','2025-09-29 15:58:46.543200'),(8,'auth','0003_alter_user_email_max_length','2025-09-29 15:58:46.678284'),(9,'auth','0004_alter_user_username_opts','2025-09-29 15:58:46.700636'),(10,'auth','0005_alter_user_last_login_null','2025-09-29 15:58:47.037394'),(11,'auth','0006_require_contenttypes_0002','2025-09-29 15:58:47.065357'),(12,'auth','0007_alter_validators_add_error_messages','2025-09-29 15:58:47.230874'),(13,'auth','0008_alter_user_username_max_length','2025-09-29 15:58:47.542795'),(14,'auth','0009_alter_user_last_name_max_length','2025-09-29 15:58:47.825202'),(15,'auth','0010_alter_group_name_max_length','2025-09-29 15:58:47.913677'),(16,'auth','0011_update_proxy_permissions','2025-09-29 15:58:48.023645'),(17,'auth','0012_alter_user_first_name_max_length','2025-09-29 15:58:48.270137'),(18,'sessions','0001_initial','2025-09-29 15:58:48.469795'),(19,'authtoken','0001_initial','2025-09-29 16:07:31.637926'),(20,'authtoken','0002_auto_20160226_1747','2025-09-29 16:07:32.461574'),(21,'authtoken','0003_tokenproxy','2025-09-29 16:07:32.497401'),(22,'authtoken','0004_alter_tokenproxy_options','2025-09-29 16:07:32.593260'),(23,'api','0001_initial','2025-09-30 06:42:56.596066'),(24,'api','0002_task_description','2025-09-30 09:40:33.835312'),(25,'api','0003_project_end_date_project_start_date_task_priority','2025-10-12 15:56:08.338060'),(26,'api','0004_chatmessage','2025-10-12 19:11:59.375944'),(27,'api','0005_task_completed_at','2025-10-14 20:03:04.489235'),(28,'api','0006_memberrating','2025-10-14 20:28:13.253525'),(29,'api','0007_alter_member_role','2025-10-14 21:09:50.356383'),(30,'api','0008_project_figma_link','2025-10-15 10:09:37.743262'),(31,'api','0009_userprofile','2025-10-15 16:12:03.709175'),(32,'api','0010_remove_userprofile_bio_and_more','2025-10-15 16:23:31.071634');
/*!40000 ALTER TABLE `django_migrations` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `django_session`
--

DROP TABLE IF EXISTS `django_session`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `django_session` (
  `session_key` varchar(40) NOT NULL,
  `session_data` longtext NOT NULL,
  `expire_date` datetime(6) NOT NULL,
  PRIMARY KEY (`session_key`),
  KEY `django_session_expire_date_a5c62663` (`expire_date`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `django_session`
--

LOCK TABLES `django_session` WRITE;
/*!40000 ALTER TABLE `django_session` DISABLE KEYS */;
/*!40000 ALTER TABLE `django_session` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2025-10-19  2:20:09
