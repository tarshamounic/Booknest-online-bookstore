export interface GuideFile {
  path: string;
  purpose: string;
  language: 'xml' | 'properties' | 'sql' | 'java' | 'json' | 'html' | 'css' | 'javascript' | 'text';
  code: string;
}

export interface GuideModule {
  id: string;
  number: string;
  title: string;
  summary: string;
  files: GuideFile[];
}

export interface ApiEndpointDoc {
  method: 'GET' | 'POST' | 'PUT' | 'DELETE';
  path: string;
  auth: 'Public' | 'Customer';
  description: string;
  sampleBody?: string;
}

export const SQL_SCHEMA_AND_SEED = `-- ============================================================
-- BookNest Online Bookstore — MySQL Schema & Sample Data
-- Customer-only architecture (7 relational tables)
-- ============================================================

CREATE DATABASE IF NOT EXISTS booknest_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE booknest_db;

-- 1. Customers table (BCrypt password hash stored securely)
CREATE TABLE users (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(100) NOT NULL,
  email VARCHAR(160) NOT NULL UNIQUE,
  password_hash VARCHAR(100) NOT NULL,
  phone VARCHAR(32) DEFAULT '',
  address_line VARCHAR(200) DEFAULT '',
  city VARCHAR(80) DEFAULT '',
  postal_code VARCHAR(24) DEFAULT '',
  country VARCHAR(80) DEFAULT '',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 2. Categories table
CREATE TABLE categories (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(80) NOT NULL UNIQUE,
  slug VARCHAR(80) NOT NULL UNIQUE,
  description VARCHAR(255) NOT NULL
);

-- 3. Books table
CREATE TABLE books (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  category_id BIGINT NOT NULL,
  title VARCHAR(160) NOT NULL,
  author VARCHAR(120) NOT NULL,
  origin VARCHAR(40) NOT NULL DEFAULT 'International',
  isbn VARCHAR(32) NOT NULL UNIQUE,
  price DECIMAL(10,2) NOT NULL CHECK (price > 0),
  stock INT NOT NULL DEFAULT 0 CHECK (stock >= 0),
  pages INT NOT NULL,
  binding VARCHAR(40) NOT NULL,
  publisher VARCHAR(120) NOT NULL,
  published_year INT NOT NULL,
  featured BOOLEAN NOT NULL DEFAULT FALSE,
  synopsis TEXT NOT NULL,
  cover_url VARCHAR(255) DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_books_category FOREIGN KEY (category_id) REFERENCES categories(id),
  INDEX idx_books_title (title),
  INDEX idx_books_author (author),
  INDEX idx_books_origin (origin),
  INDEX idx_books_category (category_id)
);

-- 4. Cart table (1 active cart per customer)
CREATE TABLE cart (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT NOT NULL UNIQUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_cart_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 5. Cart items table
CREATE TABLE cart_items (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  cart_id BIGINT NOT NULL,
  book_id BIGINT NOT NULL,
  quantity INT NOT NULL CHECK (quantity > 0 AND quantity <= 25),
  added_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_cart_items_cart FOREIGN KEY (cart_id) REFERENCES cart(id) ON DELETE CASCADE,
  CONSTRAINT fk_cart_items_book FOREIGN KEY (book_id) REFERENCES books(id),
  UNIQUE KEY uq_cart_book (cart_id, book_id)
);

-- 6. Orders table
CREATE TABLE orders (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  order_number VARCHAR(32) NOT NULL UNIQUE,
  user_id BIGINT NOT NULL,
  status ENUM('PLACED','PREPARING','SHIPPED','OUT_FOR_DELIVERY','DELIVERED') NOT NULL DEFAULT 'PLACED',
  payment_method ENUM('CASH_ON_DELIVERY','CARD_DEMO') NOT NULL DEFAULT 'CASH_ON_DELIVERY',
  recipient_name VARCHAR(100) NOT NULL,
  phone VARCHAR(32) NOT NULL,
  address_line VARCHAR(200) NOT NULL,
  city VARCHAR(80) NOT NULL,
  postal_code VARCHAR(24) NOT NULL,
  country VARCHAR(80) NOT NULL,
  delivery_notes VARCHAR(300) DEFAULT '',
  subtotal DECIMAL(10,2) NOT NULL,
  shipping_fee DECIMAL(10,2) NOT NULL,
  tax_amount DECIMAL(10,2) NOT NULL,
  total_amount DECIMAL(10,2) NOT NULL,
  tracking_code VARCHAR(40) NOT NULL UNIQUE,
  estimated_delivery DATE NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_orders_user FOREIGN KEY (user_id) REFERENCES users(id),
  INDEX idx_orders_user (user_id, created_at)
);

-- 7. Order items table (price snapshot at checkout time)
CREATE TABLE order_items (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  order_id BIGINT NOT NULL,
  book_id BIGINT NOT NULL,
  title_snapshot VARCHAR(160) NOT NULL,
  author_snapshot VARCHAR(120) NOT NULL,
  unit_price DECIMAL(10,2) NOT NULL,
  quantity INT NOT NULL CHECK (quantity > 0),
  line_total DECIMAL(10,2) NOT NULL,
  CONSTRAINT fk_order_items_order FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
  CONSTRAINT fk_order_items_book FOREIGN KEY (book_id) REFERENCES books(id)
);

-- ============================================================
-- Sample Categories & Books Data
-- ============================================================

INSERT INTO categories (name, slug, description) VALUES
  ('Fiction', 'fiction', 'Literary novels, translated stories, and global voices.'),
  ('Non-Fiction', 'non-fiction', 'History, cultural atlases, natural history, and essays.'),
  ('Technology', 'technology', 'Software architecture, Java Spring Boot, APIs, and algorithms.'),
  ('Academic', 'academic', 'International university textbooks and research references.'),
  ('Classic Literature', 'classic-literature', 'Enduring clothbound editions built to be reread.'),
  ('Cooking & Craft', 'cooking-craft', 'Seasonal kitchens, baking traditions, and slow living.');

-- All prices stored in INR (₹)
INSERT INTO books
  (category_id, title, author, origin, isbn, price, stock, pages, binding, publisher, published_year, featured, synopsis)
VALUES
  (2, 'The Quiet Herbarium', 'Clara Whitfield', 'United Kingdom', '978-1-94821-011-4', 749.00, 18, 312, 'Linen Hardcover', 'Alder & Moss Press', 2025, TRUE, 'An illustrated journey through British woodlands, coastal ferns, and monastery gardens.'),
  (1, 'Rooms Facing East', 'Daniela Okafor', 'United Kingdom', '978-1-94821-024-4', 649.00, 22, 294, 'Hardcover', 'Hearthstone Editions', 2026, TRUE, 'Over four quiet winters in a riverside guesthouse, three strangers discover forgotten correspondence.'),
  (2, 'Maps of the Forgotten Coast', 'Martin Halvorsen', 'International', '978-1-94821-038-1', 849.00, 14, 428, 'Linen Hardcover', 'Northbridge Press', 2024, TRUE, 'Five centuries of maritime trade recovered through hand-drawn lighthouse charts and timber ledgers.'),
  (6, 'Harvest & Hearth', 'Eliza Reed', 'United Kingdom', '978-1-94821-052-7', 899.00, 19, 276, 'Hardcover', 'Cedar Table Books', 2025, TRUE, 'Eighty seasonal recipes anchored around whole grains, olive oil, and stoneware baking.'),
  (1, 'The Monsoon Courtyard', 'Ananya Deshmukh', 'India', '978-93-89104-12-8', 499.00, 30, 316, 'Paperback', 'Sahyadri House', 2026, FALSE, 'Set in an ancestral teakwood home in Pune across three monsoon seasons.'),
  (3, 'Designing Resilient APIs', 'Marcus Vance', 'United States', '978-1-59327-881-2', 1299.00, 21, 412, 'Hardcover', 'Pinecone Press', 2025, FALSE, 'Schema evolution, idempotency keys, clean validation, and rate limiting for backend services.'),
  (2, 'Notes on the Small Hours', 'Sora Takahashi', 'Japan', '978-4-06521-409-1', 599.00, 28, 218, 'Paperback', 'Kyoto Paperwing', 2025, FALSE, 'Short essays exploring morning solitude and unhurried reading, translated from Japanese.'),
  (1, 'The Bookshop in Bukchon', 'Min-ji Park', 'South Korea', '978-89-364-8210-4', 579.00, 26, 288, 'Paperback', 'Namsan Literary', 2025, FALSE, 'A timber bookshop in Seoul where visitors leave handwritten recommendations inside every novel.'),
  (4, 'Foundations of Relational Databases', 'Dr. Elena Rostova & Prof. Arvind Rao', 'International', '978-0-19-884312-9', 2499.00, 11, 724, 'Hardcover', 'Global Academic Press', 2025, FALSE, 'University-level text covering relational algebra, ACID transactions, indexing, and SQL standards.'),
  (3, 'Modern Java & Spring Patterns', 'Seo-yeon Cho', 'South Korea', '978-89-364-8291-3', 1399.00, 19, 468, 'Paperback', 'Hangang Engineering', 2026, FALSE, 'Hands-on Spring Boot 3, Spring Security, BCrypt, JPA relationships, and REST API testing.');
`;

export const API_ENDPOINTS: ApiEndpointDoc[] = [
  {
    method: 'POST',
    path: '/api/auth/register',
    auth: 'Public',
    description: 'Register a new customer account with BCrypt password hashing.',
    sampleBody: `{
  "fullName": "Clara Bennett",
  "email": "clara@example.com",
  "password": "StrongPassword123!"
}`,
  },
  {
    method: 'POST',
    path: '/api/auth/login',
    auth: 'Public',
    description: 'Authenticate customer email/password and create a secure session cookie.',
    sampleBody: `{
  "email": "clara@example.com",
  "password": "StrongPassword123!"
}`,
  },
  {
    method: 'POST',
    path: '/api/auth/logout',
    auth: 'Customer',
    description: 'Invalidate the current HTTP session and clear the session cookie.',
  },
  {
    method: 'GET',
    path: '/api/books?q=herbarium&categoryId=2',
    auth: 'Public',
    description: 'Browse all books with optional title/author search and category filter.',
  },
  {
    method: 'GET',
    path: '/api/books/{id}',
    auth: 'Public',
    description: 'Fetch full details for a single book including ISBN, synopsis, and stock.',
  },
  {
    method: 'GET',
    path: '/api/categories',
    auth: 'Public',
    description: 'List all bookstore categories for navigation and filtering.',
  },
  {
    method: 'GET',
    path: '/api/cart',
    auth: 'Customer',
    description: 'Fetch the signed-in customer cart with automatically calculated totals.',
  },
  {
    method: 'POST',
    path: '/api/cart/items',
    auth: 'Customer',
    description: 'Add a book to the shopping cart or increment its quantity.',
    sampleBody: `{
  "bookId": 1,
  "quantity": 2
}`,
  },
  {
    method: 'PUT',
    path: '/api/cart/items/{bookId}',
    auth: 'Customer',
    description: 'Update quantity of a book inside the shopping cart.',
    sampleBody: `{
  "quantity": 3
}`,
  },
  {
    method: 'DELETE',
    path: '/api/cart/items/{bookId}',
    auth: 'Customer',
    description: 'Remove a specific book from the shopping cart.',
  },
  {
    method: 'POST',
    path: '/api/orders',
    auth: 'Customer',
    description: 'Place an order atomically from the current cart and clear cart items.',
    sampleBody: `{
  "recipientName": "Ananya Sharma",
  "phone": "+91 98765 43210",
  "addressLine": "14 MG Road, Indiranagar",
  "city": "Bengaluru",
  "postalCode": "560038",
  "country": "India",
  "deliveryNotes": "Leave with building security",
  "paymentMethod": "CASH_ON_DELIVERY"
}`,
  },
  {
    method: 'GET',
    path: '/api/orders',
    auth: 'Customer',
    description: 'Fetch the authenticated customer order history sorted newest first.',
  },
  {
    method: 'GET',
    path: '/api/orders/{orderId}/tracking',
    auth: 'Customer',
    description: 'Track order status, tracking code, and estimated delivery date.',
  },
  {
    method: 'GET',
    path: '/api/profile',
    auth: 'Customer',
    description: 'Retrieve the signed-in customer profile and saved delivery address.',
  },
  {
    method: 'PUT',
    path: '/api/profile',
    auth: 'Customer',
    description: 'Update full name, phone, and default delivery address.',
    sampleBody: `{
  "fullName": "Ananya Sharma",
  "phone": "+91 98765 43210",
  "addressLine": "14 MG Road, Indiranagar",
  "city": "Bengaluru",
  "postalCode": "560038",
  "country": "India"
}`,
  },
];

export const POSTMAN_COLLECTION_JSON = JSON.stringify(
  {
    info: {
      name: 'BookNest Online Bookstore API',
      schema: 'https://schema.getpostman.com/json/collection/v2.1.0/collection.json',
      description: 'Customer-only REST API testing collection for BookNest (Spring Boot + MySQL).',
    },
    variable: [{ key: 'baseUrl', value: 'http://localhost:8080' }],
    item: API_ENDPOINTS.map((ep) => ({
      name: `${ep.method} ${ep.path}`,
      request: {
        method: ep.method,
        header: ep.sampleBody
          ? [{ key: 'Content-Type', value: 'application/json' }]
          : [],
        body: ep.sampleBody
          ? { mode: 'raw', raw: ep.sampleBody }
          : undefined,
        url: {
          raw: `{{baseUrl}}${ep.path}`,
          host: ['{{baseUrl}}'],
          path: ep.path.split('?')[0].split('/').filter(Boolean),
        },
        description: ep.description,
      },
    })),
  },
  null,
  2
);

export const GUIDE_MODULES: GuideModule[] = [
  {
    id: 'mod-1',
    number: 'Module 01',
    title: 'Project Setup & Folder Structure',
    summary:
      'Start by generating a Spring Boot 3 project with Maven. Keep backend layers cleanly separated into controller, service, repository, entity, dto, config, and exception packages.',
    files: [
      {
        path: 'Folder Structure',
        purpose: 'Shows where every Java class, SQL script, and frontend asset belongs.',
        language: 'text',
        code: `booknest/
├── pom.xml
├── sql/
│   └── schema_and_seed.sql
└── src/main/
    ├── java/com/booknest/
    │   ├── BookNestApplication.java
    │   ├── config/
    │   │   └── SecurityConfig.java
    │   ├── controller/
    │   │   ├── AuthController.java
    │   │   ├── BookController.java
    │   │   ├── CartController.java
    │   │   ├── OrderController.java
    │   │   └── ProfileController.java
    │   ├── dto/
    │   │   ├── RegisterRequest.java
    │   │   ├── LoginRequest.java
    │   │   ├── CartItemRequest.java
    │   │   ├── CheckoutRequest.java
    │   │   └── ProfileUpdateRequest.java
    │   ├── entity/
    │   │   ├── User.java
    │   │   ├── Category.java
    │   │   ├── Book.java
    │   │   ├── Cart.java
    │   │   ├── CartItem.java
    │   │   ├── Order.java
    │   │   └── OrderItem.java
    │   ├── exception/
    │   │   ├── ResourceNotFoundException.java
    │   │   └── GlobalExceptionHandler.java
    │   ├── repository/
    │   │   ├── UserRepository.java
    │   │   ├── CategoryRepository.java
    │   │   ├── BookRepository.java
    │   │   ├── CartRepository.java
    │   │   ├── CartItemRepository.java
    │   │   └── OrderRepository.java
    │   └── service/
    │       ├── CustomerUserDetailsService.java
    │       ├── BookService.java
    │       ├── CartService.java
    │       └── OrderService.java
    └── resources/
        ├── application.properties
        └── static/
            ├── index.html
            ├── css/styles.css
            └── js/app.js`,
      },
      {
        path: 'src/main/resources/application.properties',
        purpose: 'Connects Spring Boot to MySQL using environment variables so credentials are never hardcoded.',
        language: 'properties',
        code: `server.port=8080

spring.datasource.url=jdbc:mysql://localhost:3306/booknest_db?useSSL=false&serverTimezone=UTC
spring.datasource.username=\${DB_USER:root}
spring.datasource.password=\${DB_PASSWORD}

spring.jpa.hibernate.ddl-auto=validate
spring.jpa.show-sql=false
spring.jpa.properties.hibernate.format_sql=true

# Secure session cookie settings
server.servlet.session.cookie.http-only=true
server.servlet.session.cookie.same-site=lax`,
      },
    ],
  },
  {
    id: 'mod-2',
    number: 'Module 02',
    title: 'MySQL Schema & Sample Data',
    summary:
      'Run schema_and_seed.sql in MySQL Workbench or the mysql CLI. It creates all seven normalized tables with foreign key integrity, check constraints, and initial bookstore inventory.',
    files: [
      {
        path: 'sql/schema_and_seed.sql',
        purpose: 'Defines users, categories, books, cart, cart_items, orders, and order_items plus sample books.',
        language: 'sql',
        code: SQL_SCHEMA_AND_SEED,
      },
    ],
  },
  {
    id: 'mod-3',
    number: 'Module 03',
    title: 'JPA Entities & Repositories',
    summary:
      'Spring Data JPA maps each MySQL table to a Java class. Repositories eliminate boilerplate SQL while using parameterized JPQL queries to block SQL injection.',
    files: [
      {
        path: 'src/main/java/com/booknest/entity/Book.java',
        purpose: 'Maps the books table and its Many-to-One link to categories.',
        language: 'java',
        code: `package com.booknest.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;

@Entity
@Table(name = "books")
public class Book {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.EAGER, optional = false)
    @JoinColumn(name = "category_id")
    private Category category;

    @Column(nullable = false, length = 160)
    private String title;

    @Column(nullable = false, length = 120)
    private String author;

    @Column(nullable = false, unique = true, length = 32)
    private String isbn;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal price;

    @Column(nullable = false)
    private Integer stock;

    private Integer pages;
    private String binding;
    private String publisher;

    @Column(name = "published_year")
    private Integer publishedYear;

    private Boolean featured;

    @Column(columnDefinition = "TEXT")
    private String synopsis;

    // Getters and setters omitted for brevity
}`,
      },
      {
        path: 'src/main/java/com/booknest/repository/BookRepository.java',
        purpose: 'Provides safe parameterized search by title or author and category filtering.',
        language: 'java',
        code: `package com.booknest.repository;

import com.booknest.entity.Book;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

public interface BookRepository extends JpaRepository<Book, Long> {
    @Query("""
        SELECT b FROM Book b
        WHERE (:categoryId IS NULL OR b.category.id = :categoryId)
          AND (:q IS NULL OR :q = ''
               OR LOWER(b.title) LIKE LOWER(CONCAT('%', :q, '%'))
               OR LOWER(b.author) LIKE LOWER(CONCAT('%', :q, '%')))
        ORDER BY b.featured DESC, b.title ASC
        """)
    List<Book> searchBooks(@Param("q") String q, @Param("categoryId") Long categoryId);
}`,
      },
    ],
  },
  {
    id: 'mod-4',
    number: 'Module 04',
    title: 'Spring Security & BCrypt Auth',
    summary:
      'Protects customer routes (/api/cart/**, /api/orders/**, /api/profile/**) while leaving catalog browsing public. Passwords are always hashed with BCryptPasswordEncoder.',
    files: [
      {
        path: 'src/main/java/com/booknest/config/SecurityConfig.java',
        purpose: 'Configures route access rules, BCrypt hashing, and session-based logout.',
        language: 'java',
        code: `package com.booknest.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;

@Configuration
public class SecurityConfig {

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder(12);
    }

    @Bean
    public AuthenticationManager authenticationManager(
            AuthenticationConfiguration config) throws Exception {
        return config.getAuthenticationManager();
    }

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http
            .csrf(csrf -> csrf.ignoringRequestMatchers("/api/**"))
            .authorizeHttpRequests(auth -> auth
                .requestMatchers("/", "/index.html", "/css/**", "/js/**", "/images/**").permitAll()
                .requestMatchers("/api/auth/register", "/api/auth/login").permitAll()
                .requestMatchers("/api/books/**", "/api/categories/**").permitAll()
                .requestMatchers("/api/cart/**", "/api/orders/**", "/api/profile/**", "/api/auth/logout")
                    .authenticated()
                .anyRequest().permitAll()
            )
            .logout(logout -> logout
                .logoutUrl("/api/auth/logout")
                .invalidateHttpSession(true)
                .deleteCookies("JSESSIONID")
                .logoutSuccessHandler((req, res, auth) -> res.setStatus(200))
            );
        return http.build();
    }
}`,
      },
    ],
  },
  {
    id: 'mod-5',
    number: 'Module 05',
    title: 'REST Controllers & Atomic Checkout',
    summary:
      'Transactional checkout guarantees that creating the order, snapshotting order_items prices, decrementing stock, and clearing cart_items all succeed or roll back together.',
    files: [
      {
        path: 'src/main/java/com/booknest/service/OrderService.java',
        purpose: 'Executes atomic order placement inside @Transactional and calculates shipping/tax server-side.',
        language: 'java',
        code: `package com.booknest.service;

import com.booknest.dto.CheckoutRequest;
import com.booknest.entity.*;
import com.booknest.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.util.UUID;

@Service
public class OrderService {
    private static final BigDecimal FREE_SHIPPING_MIN = new BigDecimal("999.00");
    private static final BigDecimal SHIPPING_FEE = new BigDecimal("79.00");
    private static final BigDecimal TAX_RATE = new BigDecimal("0.05");

    private final CartRepository cartRepo;
    private final CartItemRepository cartItemRepo;
    private final OrderRepository orderRepo;

    public OrderService(CartRepository cartRepo, CartItemRepository cartItemRepo, OrderRepository orderRepo) {
        this.cartRepo = cartRepo;
        this.cartItemRepo = cartItemRepo;
        this.orderRepo = orderRepo;
    }

    @Transactional
    public Order placeOrder(User user, CheckoutRequest req) {
        Cart cart = cartRepo.findByUserId(user.getId())
            .orElseThrow(() -> new IllegalStateException("Shopping cart is empty."));
        var items = cartItemRepo.findByCartId(cart.getId());
        if (items.isEmpty()) {
            throw new IllegalStateException("Shopping cart is empty.");
        }

        BigDecimal subtotal = BigDecimal.ZERO;
        Order order = new Order();
        order.setOrderNumber("BN-" + LocalDate.now().getYear() + "-" + (1000 + (int)(Math.random() * 9000)));
        order.setUser(user);
        order.setStatus(Order.Status.PLACED);
        order.setRecipientName(req.recipientName());
        order.setPhone(req.phone());
        order.setAddressLine(req.addressLine());
        order.setCity(req.city());
        order.setPostalCode(req.postalCode());
        order.setCountry(req.country());
        order.setDeliveryNotes(req.deliveryNotes());
        order.setTrackingCode("TRK-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
        order.setEstimatedDelivery(LocalDate.now().plusDays(5));

        for (CartItem ci : items) {
            Book book = ci.getBook();
            if (book.getStock() < ci.getQuantity()) {
                throw new IllegalStateException("Insufficient stock for " + book.getTitle());
            }
            book.setStock(book.getStock() - ci.getQuantity());
            BigDecimal lineTotal = book.getPrice().multiply(BigDecimal.valueOf(ci.getQuantity()));
            subtotal = subtotal.add(lineTotal);

            OrderItem oi = new OrderItem();
            oi.setOrder(order);
            oi.setBook(book);
            oi.setTitleSnapshot(book.getTitle());
            oi.setAuthorSnapshot(book.getAuthor());
            oi.setUnitPrice(book.getPrice());
            oi.setQuantity(ci.getQuantity());
            oi.setLineTotal(lineTotal);
            order.getItems().add(oi);
        }

        BigDecimal shipping = subtotal.compareTo(FREE_SHIPPING_MIN) >= 0 ? BigDecimal.ZERO : SHIPPING_FEE;
        BigDecimal tax = subtotal.multiply(TAX_RATE).setScale(2, RoundingMode.HALF_UP);
        order.setSubtotal(subtotal);
        order.setShippingFee(shipping);
        order.setTaxAmount(tax);
        order.setTotalAmount(subtotal.add(shipping).add(tax));

        Order saved = orderRepo.save(order);
        cartItemRepo.deleteAllByCartId(cart.getId());
        return saved;
    }
}`,
      },
      {
        path: 'src/main/java/com/booknest/exception/GlobalExceptionHandler.java',
        purpose: 'Returns clean JSON validation and error responses without leaking stack traces.',
        language: 'java',
        code: `package com.booknest.exception;

import org.springframework.http.*;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.*;
import java.util.*;

@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<Map<String, Object>> handleValidation(MethodArgumentNotValidException ex) {
        Map<String, String> errors = new HashMap<>();
        ex.getBindingResult().getFieldErrors()
            .forEach(err -> errors.put(err.getField(), err.getDefaultMessage()));
        return ResponseEntity.badRequest().body(Map.of("error", "Validation failed", "fields", errors));
    }

    @ExceptionHandler(IllegalStateException.class)
    public ResponseEntity<Map<String, String>> handleBusiness(IllegalStateException ex) {
        return ResponseEntity.status(HttpStatus.BAD_REQUEST)
            .body(Map.of("error", ex.getMessage()));
    }
}`,
      },
    ],
  },
];
