

package com.example.billreminder.repository;

import java.time.LocalDate;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import com.example.billreminder.entity.Bill;

public interface BillRepository extends JpaRepository<Bill, Long> {

	
	List<Bill> findByStatusAndDueDateBetween(
	        String status,
	        LocalDate startDate,
	        LocalDate endDate
	);
	
	List<Bill> findByStatusAndDueDateBefore(
	        String status,
	        LocalDate date
	);
	
	List<Bill> findByStatus(String status);
	
	List<Bill> findAllByOrderByDueDateAsc();
}

