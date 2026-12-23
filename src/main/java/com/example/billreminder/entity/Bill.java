package com.example.billreminder.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Pattern;

import java.math.BigDecimal;
import java.time.LocalDate;


@Entity
@Table(name = "bills")
public class Bill {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @NotBlank(message = "Bill name is required")
    private String billName;

    @NotNull(message = "Amount is required")
    @DecimalMin(value = "0.0", inclusive = false,
            message = "Amount must be greater than zero")
    private BigDecimal amount;

    @NotNull(message = "Due date is required")
    private LocalDate dueDate;

    @NotBlank(message = "Status is required")
    @Pattern(regexp = "PAID|UNPAID",
            message = "Status must be PAID or UNPAID")
    private String status;
    
 


public Long getId() {
    return id;
}

public void setId(Long id) {
    this.id = id;
}

public String getBillName() {
    return billName;
}

public void setBillName(String billName) {
    this.billName = billName;
}

public BigDecimal getAmount() {
    return amount;
}

public void setAmount(BigDecimal amount) {
    this.amount = amount;
}

public LocalDate getDueDate() {
    return dueDate;
}

public void setDueDate(LocalDate dueDate) {
    this.dueDate = dueDate;
}

public String getStatus() {
    return status;
}

public void setStatus(String status) {
    this.status = status;
}
   
}


