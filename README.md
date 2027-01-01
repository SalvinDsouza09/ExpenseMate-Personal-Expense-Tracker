

# ExpenseMate – Personal Expense Tracker

A full-stack personal expense tracking application built with **React.js, Java Spring Boot, and MySQL**. ExpenseMate helps users manage their income and expenses, organize transactions, and monitor their monthly financial activities through an interactive dashboard.

## 🚀 Features

- **User Authentication:** Secure registration and login using JWT authentication.
- **Dashboard:** View monthly income, expenses, and available balance.
- **Transaction Management:** Add, edit, delete, and manage income and expense transactions.
- **Category Management:** Create, update, and delete transaction categories.
- **Transaction Filtering:** Filter transactions by type, category, and date range.
- **Data Security:** BCrypt password hashing and user-specific data access.
- **REST API:** Backend APIs for communication between frontend and backend.

## 🛠️ Tech Stack

| Category | Technologies |
|---|---|
| Frontend | React.js, Vite, HTML5, CSS3, JavaScript |
| Backend | Java 17, Spring Boot |
| ORM | Spring Data JPA, Hibernate |
| Security | Spring Security, JWT, BCrypt |
| Database | MySQL |
| API Testing | Postman |
| Build Tool | Maven |
| Development Tools | VS Code, Eclipse, MySQL Workbench |

## 🏗️ Application Architecture

The application follows a three-layer client-server architecture:

1. **Frontend:** React.js provides the user interface and communicates with backend APIs using Axios.
2. **Backend:** Spring Boot handles authentication, business logic, transaction management, and API requests.
3. **Database:** MySQL stores user accounts, categories, and transaction records.

## 📂 Project Structure

```text
ExpenseMate-Personal-Expense-Tracker/
│
├── expensemate-frontend/
│   ├── public/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   └── utils/
│   ├── package.json
│   └── vite.config.js
│
├── expensemate/
│   ├── src/
│   │   ├── main/
│   │   │   ├── java/com/expensemate/
│   │   │   │   ├── config/
│   │   │   │   ├── controller/
│   │   │   │   ├── dto/
│   │   │   │   ├── entity/
│   │   │   │   ├── exception/
│   │   │   │   ├── repository/
│   │   │   │   ├── security/
│   │   │   │   └── service/
│   │   │   └── resources/
│   │   └── test/
│   ├── pom.xml
│   └── mvnw
│
└── README.md
```

## ⚙️ Installation and Setup

### Prerequisites

Install the following before running the application:

- Java Development Kit (JDK 17)
- Node.js and npm
- MySQL Server and MySQL Workbench
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/SalvinDsouza09/ExpenseMate-Personal-Expense-Tracker.git
```

Navigate into the project:

```bash
cd ExpenseMate-Personal-Expense-Tracker
```

### 2. Configure the Database

1. Start your MySQL server.
2. Open MySQL Workbench.
3. Create a database named:

```sql
CREATE DATABASE expensemate;
```

4. Configure the database connection and JWT secret in the backend application configuration.
5. Use environment variables or local configuration for credentials. Do not commit passwords or secrets to GitHub.

### 3. Run the Spring Boot Backend

Open a terminal:

```bash
cd expensemate
```

On Windows:

```bash
.\mvnw.cmd spring-boot:run
```

### 4. Run the React Frontend

Open another terminal:

```bash
cd expensemate-frontend
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Open the local URL displayed in the terminal to access ExpenseMate.

## 🔐 Security

- JWT-based authentication.
- BCrypt password hashing.
- Protected backend endpoints.
- User-specific access control for financial records.
- Validation and centralized exception handling.
- JWT token expiration after 24 hours.

## 🧪 API Testing

Backend APIs were tested using Postman.

**Testing result:** 65 successful API checks covering authentication, category management, transactions, filtering, and user-specific access control.

## 🎯 Project Objective

The objective of ExpenseMate is to provide a simple and secure platform for managing personal finances. It demonstrates full-stack development, REST API integration, database management, authentication, and frontend-backend communication.

## 👨‍💻 Developer

**Salvin Dsouza**

- GitHub: [SalvinDsouza09](https://github.com/SalvinDsouza09)
- LinkedIn: [salvin-dsouza](https://linkedin.com/in/salvin-dsouza/)

---

⭐ If you find this project useful, consider giving the repository a star!

