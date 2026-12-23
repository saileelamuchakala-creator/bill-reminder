
package com.example.billreminder.service;

import java.time.LocalDate;
import java.util.List;

import org.springframework.stereotype.Service;

import com.example.billreminder.entity.Bill;
import com.example.billreminder.repository.BillRepository;

@Service
public class BillService {

    private final BillRepository billRepository;

    public BillService(BillRepository billRepository) {
        this.billRepository = billRepository;
    }

    public Bill addBill(Bill bill) {
        return billRepository.save(bill);
    }

    public List<Bill> getAllBills() {
        return billRepository.findAll();
    }
    

    public Bill getBillById(Long id) {
        return billRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Bill not found with ID: " + id));
   }
    
    public Bill updateBill(Long id, Bill updatedBill) {

        Bill existingBill = getBillById(id);

        existingBill.setBillName(updatedBill.getBillName());
        existingBill.setAmount(updatedBill.getAmount());
        existingBill.setDueDate(updatedBill.getDueDate());
        existingBill.setStatus(updatedBill.getStatus());

        return billRepository.save(existingBill);
    }
    
    public void deleteBill(Long id) {
        Bill existingBill = getBillById(id);
        billRepository.delete(existingBill);
    }
   
    public Bill updateBillStatus(Long id, String status) {

        Bill bill = getBillById(id);

        bill.setStatus(status);

        return billRepository.save(bill);
    }
    
    public List<Bill> getUpcomingBills() {

        LocalDate today = LocalDate.now();
        LocalDate nextWeek = today.plusDays(7);

        return billRepository.findByStatusAndDueDateBetween(
                "UNPAID",
                today,
                nextWeek
        );
    }
    public List<Bill> getOverdueBills() {

        LocalDate today = LocalDate.now();

        return billRepository.findByStatusAndDueDateBefore(
                "UNPAID",
                today
        );
    }
    public List<Bill> getBillsByStatus(String status) {
        return billRepository.findByStatus(status.toUpperCase());
    }
    
    public List<Bill> getBillsSortedByDueDate() {
        return billRepository.findAllByOrderByDueDateAsc();
    }
}






