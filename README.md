# Node.js Authentication REST API Template

## Introduction

This repository contains a Node.js JWT Authentication REST API template. 

Language: [TypeScript](https://www.typescriptlang.org/)
Framework: [Express](https://expressjs.com/)
Database: [PostgreSQL](https://www.postgresql.org/) with [Prisma ORM](https://www.prisma.io/)
Token/Hashing: [jsonwebtoken](https://www.npmjs.com/package/jsonwebtoken) / [bcrypt](https://www.npmjs.com/package/bcrypt)

## Run the project locally

#### 1. Install dependencies
```
npm install
```
#### 2. Run the Docker container
```
docker compose up
```

#### 3. Run the Prisma Migrations & Generate types
(If not already applied)
```
npm run prisma:migrate
npm run prisma:generate
```

#### 3. Run the server 
```
# using nodemon 
npm run dev
```

## Run the tests

#### 1. Install dependencies 
(If not already installed)
```
npm install
```
#### 2. Run the pretest in testing Docker container
```
# Retrieving test env and applying Prisma migrations
npm run pretest
```

#### 3. Run the tests 
```
# Running the tests and shutting down testing container
npm run test
```


