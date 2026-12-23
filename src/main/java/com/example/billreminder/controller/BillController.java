
package com.example.billreminder.controller;

import jakarta.validation.Valid;

import java.util.List;
import org.springframework.web.bind.annotation.*;
import com.example.billreminder.entity.Bill;
import com.example.billreminder.service.BillService;

@RestController
@RequestMapping("/api/bills")
public class BillController {

    private final BillService billService;

    public BillController(BillService billService) {
        this.billService = billService;
    }

    @PostMapping
    public Bill addBill(@Valid @RequestBody Bill bill) {
        return billService.addBill(bill);
    }

    @GetMapping
    public List<Bill> getAllBills() {
        return billService.getAllBills();
    }
    
    @GetMapping("/{id}")
    public Bill getBillById(@PathVariable Long id) {
        return billService.getBillById(id);
    }
    
    @PutMapping("/{id}")
    public Bill updateBill(@PathVariable Long id, @Valid @RequestBody Bill bill) {
        return billService.updateBill(id, bill);
    }
    
    @DeleteMapping("/{id}")
    public String deleteBill(@PathVariable Long id) {
        billService.deleteBill(id);
        return "Bill deleted successfully!";
    }
    
    @PatchMapping("/{id}/status")
    public Bill updateBillStatus(
            @PathVariable Long id,
            @RequestParam String status) {

        return billService.updateBillStatus(id, status);
    }
    
    @GetMapping("/upcoming")
    public List<Bill> getUpcomingBills() {
        return billService.getUpcomingBills();
    }
    
    @GetMapping("/overdue")
    public List<Bill> getOverdueBills() {
        return billService.getOverdueBills();
    }
    
    @GetMapping("/status/{status}")
    public List<Bill> getBillsByStatus(@PathVariable String status) {
        return billService.getBillsByStatus(status);
    }
    
    @GetMapping("/sorted")
    public List<Bill> getBillsSortedByDueDate() {
        return billService.getBillsSortedByDueDate();
    }
}


