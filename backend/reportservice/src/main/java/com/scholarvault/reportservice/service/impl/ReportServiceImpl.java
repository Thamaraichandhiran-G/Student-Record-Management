package com.scholarvault.reportservice.service.impl;

import com.itextpdf.kernel.colors.ColorConstants;
import com.itextpdf.kernel.geom.PageSize;
import com.itextpdf.kernel.pdf.PdfDocument;
import com.itextpdf.kernel.pdf.PdfWriter;
import com.itextpdf.layout.Document;
import com.itextpdf.layout.element.Cell;
import com.itextpdf.layout.element.Image;
import com.itextpdf.layout.element.Paragraph;
import com.itextpdf.layout.element.Table;
import com.itextpdf.layout.properties.TextAlignment;
import com.itextpdf.layout.properties.UnitValue;
import com.itextpdf.barcodes.Barcode128;
import com.itextpdf.barcodes.BarcodeQRCode;
import com.itextpdf.io.image.ImageDataFactory;

import com.scholarvault.reportservice.dto.IDCardRequest;
import com.scholarvault.reportservice.entity.Report;
import com.scholarvault.reportservice.repository.ReportRepository;
import com.scholarvault.reportservice.service.ReportService;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.io.ByteArrayOutputStream;
import java.io.FileOutputStream;
import java.time.LocalDateTime;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class ReportServiceImpl implements ReportService {

        private final ReportRepository repository;
        private final com.scholarvault.reportservice.feignclient.AdminServiceClient adminServiceClient;
        private final com.scholarvault.reportservice.feignclient.StudentServiceClient studentServiceClient;

        private void audit(String user, String action, String role, String target, String details) {
                try {
                        adminServiceClient.logAction(com.scholarvault.reportservice.dto.AuditLogRequest.builder()
                                        .user(user)
                                        .action(action)
                                        .role(role)
                                        .target(target)
                                        .details(details)
                                        .ip("0.0.0.0")
                                        .build());
                } catch (Exception e) {
                        System.err.println("Audit logging failed in ReportService: " + e.getMessage());
                }
        }

        @Value("${app.reports.base-path:reports/}")
        private String baseReportPath;

        @SuppressWarnings({ "null", "unchecked" })
        @Override
        public Report generateTranscript(String studentId) {
                String subDir = "transcripts/";
                String fileName = studentId + "_TRANSCRIPT_" + UUID.randomUUID().toString().substring(0, 5) + ".pdf";
                String pdfUrl = baseReportPath + subDir + fileName;

                // Fetch student data — try student_profiles first, then alumni_profiles
                java.util.Map<String, Object> profile;
                try {
                        profile = (java.util.Map<String, Object>) studentServiceClient.getProfile(studentId);
                } catch (Exception e) {
                        // Student profile not found, try alumni profile
                        try {
                                profile = (java.util.Map<String, Object>) studentServiceClient
                                                .getAlumniProfile(studentId);
                        } catch (Exception e2) {
                                throw new RuntimeException("Could not fetch student/alumni profile for transcript: "
                                                + e2.getMessage());
                        }
                }

                try (ByteArrayOutputStream baos = new ByteArrayOutputStream()) {
                        PdfWriter writer = new PdfWriter(baos);
                        PdfDocument pdf = new PdfDocument(writer);
                        Document document = new Document(pdf, PageSize.A4);
                        document.setMargins(20, 30, 20, 30);

                        // 1. Institution Header
                        document.add(new Paragraph("KARPAGAM COLLEGE OF ENGINEERING")
                                        .setBold().setFontSize(20).setTextAlignment(TextAlignment.CENTER)
                                        .setMarginBottom(0));
                        document.add(
                                        new Paragraph("Verification Node: "
                                                        + UUID.randomUUID().toString().substring(0, 8).toUpperCase())
                                                        .setFontSize(8).setTextAlignment(TextAlignment.CENTER)
                                                        .setFontColor(ColorConstants.GRAY)
                                                        .setMarginBottom(5));

                        document.add(new Paragraph("OFFICIAL ACADEMIC TRANSCRIPT")
                                        .setBold().setFontSize(12).setTextAlignment(TextAlignment.CENTER)
                                        .setUnderline());

                        // 2. Student Info Section
                        float[] topDetailWidths = { 1, 2, 1, 2 };
                        Table topTable = new Table(UnitValue.createPercentArray(topDetailWidths))
                                        .setWidth(UnitValue.createPercentValue(100));
                        topTable.setBorder(com.itextpdf.layout.borders.Border.NO_BORDER);

                        addDetailCell(topTable, "Full Name", (String) profile.get("name"));
                        addDetailCell(topTable, "Regd. No.", (String) profile.get("studentId"));
                        addDetailCell(topTable, "Course", (String) profile.get("programme"));
                        addDetailCell(topTable, "Department", (String) profile.get("department"));
                        addDetailCell(topTable, "Batch", (String) profile.get("batch"));
                        addDetailCell(topTable, "College", "ScholarVault Institute of Engineering");

                        document.add(topTable.setMarginTop(10).setMarginBottom(15));

                        // 3. Academic Records - Two column layout across semesters
                        java.util.List<java.util.Map<String, Object>> records = (java.util.List<java.util.Map<String, Object>>) profile
                                        .get("academicHistory");

                        if (records != null && !records.isEmpty()) {
                                float[] layoutWidths = { 1, 1 };
                                Table containerTable = new Table(UnitValue.createPercentArray(layoutWidths))
                                                .setWidth(UnitValue.createPercentValue(100));
                                containerTable.setBorder(com.itextpdf.layout.borders.Border.NO_BORDER);

                                double cumulativePoints = 0;
                                double cumulativeCredits = 0;

                                for (int i = 0; i < records.size(); i++) {
                                        java.util.Map<String, Object> semRecord = records.get(i);
                                        String semName = (String) semRecord.get("semester");
                                        java.util.List<java.util.Map<String, Object>> courses = (java.util.List<java.util.Map<String, Object>>) semRecord
                                                        .get("courses");

                                        Cell semCell = new Cell()
                                                        .setBorder(com.itextpdf.layout.borders.Border.NO_BORDER)
                                                        .setPaddingRight(5)
                                                        .setPaddingLeft(5).setPaddingBottom(10);
                                        Table semTable = createSemesterTable(semName, courses);
                                        semCell.add(semTable);

                                        // Calculations
                                        double sgpa = parseDoubleValue(semRecord.get("gpa"));
                                        double semCredits = 0;
                                        double semPoints = 0;
                                        if (courses != null) {
                                                for (java.util.Map<String, Object> c : courses) {
                                                        double cr = parseDoubleValue(c.get("credits"));
                                                        double gp = resolveGradePoint(c);
                                                        semCredits += cr;
                                                        semPoints += (cr * gp);
                                                }
                                        }
                                        cumulativePoints += semPoints;
                                        cumulativeCredits += semCredits;
                                        double runningCgpa = (cumulativeCredits > 0)
                                                        ? cumulativePoints / cumulativeCredits
                                                        : 0.0;

                                        Table statsTable = new Table(UnitValue.createPercentArray(new float[] { 1, 1 }))
                                                        .setWidth(UnitValue.createPercentValue(100));
                                        statsTable.addCell(new Cell()
                                                        .add(new Paragraph("SGPA: " + String.format("%.2f", sgpa))
                                                                        .setFontSize(7).setBold())
                                                        .setBorder(com.itextpdf.layout.borders.Border.NO_BORDER));
                                        statsTable.addCell(new Cell()
                                                        .add(new Paragraph(
                                                                        "CGPA: " + String.format("%.2f", runningCgpa))
                                                                        .setFontSize(7).setBold())
                                                        .setTextAlignment(TextAlignment.RIGHT)
                                                        .setBorder(com.itextpdf.layout.borders.Border.NO_BORDER));
                                        semCell.add(statsTable.setMarginTop(2));

                                        containerTable.addCell(semCell);
                                }

                                if (records.size() % 2 != 0) {
                                        containerTable.addCell(new Cell()
                                                        .setBorder(com.itextpdf.layout.borders.Border.NO_BORDER));
                                }

                                document.add(containerTable);

                                // 4. Summary Footer
                                document.add(new Paragraph("\nTotal Credits Cleared: " + (int) cumulativeCredits)
                                                .setBold().setFontSize(10).setTextAlignment(TextAlignment.CENTER)
                                                .setMarginTop(10));
                                document.add(new Paragraph(
                                                "The candidate has successfully completed the course securing a CGPA of "
                                                                + String.format("%.2f", (cumulativeCredits > 0
                                                                                ? cumulativePoints / cumulativeCredits
                                                                                : 0.0))
                                                                + " on a 10 Point Scale")
                                                .setFontSize(10).setTextAlignment(TextAlignment.CENTER).setItalic());

                        } else {
                                document.add(new Paragraph(
                                                "No official academic records available for this registration number.")
                                                .setItalic().setFontColor(ColorConstants.RED)
                                                .setTextAlignment(TextAlignment.CENTER));
                        }

                        // 5. Signature Section
                        document.add(new Paragraph("\n\n\nREGISTRAR")
                                        .setBold().setFontSize(10).setTextAlignment(TextAlignment.RIGHT)
                                        .setMarginRight(20));
                        document.add(new Paragraph("ScholarVault University of Technology")
                                        .setFontSize(9).setTextAlignment(TextAlignment.RIGHT).setMarginRight(20));

                        document.close();

                        ensureDirectory(baseReportPath + subDir);
                        try (FileOutputStream fos = new FileOutputStream(pdfUrl)) {
                                fos.write(baos.toByteArray());
                        }
                } catch (Exception e) {
                        throw new RuntimeException("Failed to generate premium transcript PDF: " + e.getMessage());
                }

                Report report = Report.builder()
                                .studentId(studentId)
                                .reportType("OFFICIAL_TRANSCRIPT")
                                .status("GENERATED")
                                .pdfUrl(pdfUrl)
                                .generatedAt(LocalDateTime.now())
                                .build();

                Report savedReport = repository.save(report);
                audit(studentId, "TRANSCRIPT_GENERATED", "REGISTRAR", "REPORT_" + savedReport.getId(),
                                "Premium BPUT-style layout generated");
                return savedReport;
        }

        private void addDetailCell(Table table, String label, String value) {
                table.addCell(new Cell().add(new Paragraph(label).setBold().setFontSize(8))
                                .setBorder(com.itextpdf.layout.borders.Border.NO_BORDER));
                table.addCell(new Cell().add(new Paragraph(": " + (value != null ? value : "N/A")).setFontSize(8))
                                .setBorder(com.itextpdf.layout.borders.Border.NO_BORDER));
        }

        private Table createSemesterTable(String semesterName, java.util.List<java.util.Map<String, Object>> courses) {
                float[] widths = { 1.5f, 4.5f, 0.8f, 0.8f, 0.8f };
                Table table = new Table(UnitValue.createPercentArray(widths))
                                .setWidth(UnitValue.createPercentValue(100));

                table.addHeaderCell(new Cell(1, 5)
                                .add(new Paragraph(semesterName).setBold().setFontSize(7)
                                                .setTextAlignment(TextAlignment.CENTER))
                                .setBackgroundColor(ColorConstants.LIGHT_GRAY));

                table.addHeaderCell(new Cell().add(new Paragraph("Sub. Code").setBold().setFontSize(6)));
                table.addHeaderCell(new Cell().add(new Paragraph("Subject").setBold().setFontSize(6)));
                table.addHeaderCell(new Cell().add(new Paragraph("Cr.").setBold().setFontSize(6)));
                table.addHeaderCell(new Cell().add(new Paragraph("Gr.").setBold().setFontSize(6)));
                table.addHeaderCell(new Cell().add(new Paragraph("Pt.").setBold().setFontSize(6)));

                if (courses != null) {
                        for (java.util.Map<String, Object> course : courses) {
                                table.addCell(new Cell()
                                                .add(new Paragraph((String) course.get("courseCode")).setFontSize(6)));
                                table.addCell(new Cell()
                                                .add(new Paragraph((String) course.get("courseName")).setFontSize(6)));
                                table.addCell(new Cell()
                                                .add(new Paragraph(course.get("credits") != null
                                                                ? course.get("credits").toString()
                                                                : "0")
                                                                .setFontSize(6)));
                                table.addCell(new Cell()
                                                .add(new Paragraph((String) course.get("letterGrade")).setFontSize(6)));
                                table.addCell(new Cell().add(
                                                new Paragraph(String.valueOf((int) resolveGradePoint(course)))
                                                                .setFontSize(6)));
                        }
                }
                return table;
        }

        private void ensureDirectory(String path) {
                java.io.File dir = new java.io.File(path);
                if (!dir.exists()) {
                        dir.mkdirs();
                }
        }

        @SuppressWarnings("null")
        @Override
        public Report generateIDCard(IDCardRequest request) {
                String subDir = "id-cards/";
                String fileName = request.getStudentId() + "_ID_CARD_" + UUID.randomUUID().toString().substring(0, 5)
                                + ".pdf";
                String pdfPath = baseReportPath + subDir + fileName;

                try (ByteArrayOutputStream baos = new ByteArrayOutputStream()) {
                        PdfWriter writer = new PdfWriter(baos);
                        PdfDocument pdf = new PdfDocument(writer);
                        // ID Card size: 3.375 x 2.125 inches (CR80)
                        PageSize pageSize = new PageSize(243, 153);
                        pdf.setDefaultPageSize(pageSize);
                        Document document = new Document(pdf);
                        document.setMargins(5, 5, 5, 5);

                        // Header
                        document.add(new Paragraph("SCHOLARVAULT")
                                        .setFontColor(ColorConstants.BLUE)
                                        .setBold()
                                        .setFontSize(10)
                                        .setTextAlignment(TextAlignment.CENTER));

                        String statusText = "ALUMNI".equalsIgnoreCase(request.getUserType()) ? "ALUMNI"
                                        : "ACTIVE STUDENT";
                        document.add(new Paragraph(statusText + " IDENTITY CARD")
                                        .setFontSize(6)
                                        .setTextAlignment(TextAlignment.CENTER)
                                        .setMarginBottom(5));

                        // Content Table: 3 columns (Photo, Information, Identification Codes)
                        float[] columnWidths = { 25f, 50f, 25f };
                        Table table = new Table(UnitValue.createPercentArray(columnWidths));
                        table.setWidth(UnitValue.createPercentValue(100));

                        // Cell 1: Student Photo
                        Cell photoCell = new Cell().setBorder(com.itextpdf.layout.borders.Border.NO_BORDER)
                                        .setVerticalAlignment(com.itextpdf.layout.properties.VerticalAlignment.MIDDLE)
                                        .setTextAlignment(TextAlignment.CENTER);

                        String photoData = request.getPhotoUrl();
                        if (photoData != null && !photoData.isEmpty()) {
                                try {
                                        byte[] imageBytes;
                                        if (photoData.contains(",")) {
                                                imageBytes = java.util.Base64.getDecoder()
                                                                .decode(photoData.split(",")[1]);
                                        } else {
                                                imageBytes = java.util.Base64.getDecoder().decode(photoData);
                                        }
                                        Image studentPhoto = new Image(ImageDataFactory.create(imageBytes));
                                        studentPhoto.scaleToFit(50, 65);
                                        studentPhoto.setPadding(2);
                                        photoCell.add(studentPhoto);
                                } catch (Exception e) {
                                        photoCell.add(new Paragraph("[PHOTO ERROR]").setFontSize(5));
                                }
                        } else {
                                photoCell.add(new Paragraph("[NO PHOTO]").setFontSize(5));
                        }
                        table.addCell(photoCell);

                        // Cell 2: Academic Profile Info
                        Cell infoCell = new Cell().setBorder(com.itextpdf.layout.borders.Border.NO_BORDER)
                                        .setVerticalAlignment(com.itextpdf.layout.properties.VerticalAlignment.MIDDLE);
                        infoCell.add(new Paragraph(request.getName()).setBold().setFontSize(8).setMarginBottom(1));
                        infoCell.add(new Paragraph("RN: " + request.getRollNo()).setFontSize(6).setMarginBottom(0));
                        infoCell.add(new Paragraph("DT: " + request.getDepartment()).setFontSize(6).setMarginBottom(0));
                        infoCell.add(new Paragraph("BT: " + request.getBatch()).setFontSize(6));
                        table.addCell(infoCell);

                        // Cell 3: Verification Codes
                        Cell codeCell = new Cell().setBorder(com.itextpdf.layout.borders.Border.NO_BORDER)
                                        .setVerticalAlignment(com.itextpdf.layout.properties.VerticalAlignment.MIDDLE)
                                        .setTextAlignment(TextAlignment.RIGHT);

                        // Barcode
                        Barcode128 barcode = new Barcode128(pdf);
                        barcode.setCodeType(Barcode128.CODE128);
                        barcode.setCode(request.getRollNo());
                        Image barcodeImage = new Image(
                                        barcode.createFormXObject(ColorConstants.BLACK, ColorConstants.BLACK, pdf));
                        barcodeImage.scaleToFit(50, 15);
                        barcodeImage.setMarginBottom(2);
                        codeCell.add(barcodeImage);

                        // QR Code
                        BarcodeQRCode qrCode = new BarcodeQRCode("SV-VERIFY-" + request.getRollNo());
                        Image qrCodeImage = new Image(qrCode.createFormXObject(pdf));
                        qrCodeImage.scaleToFit(30, 30);
                        codeCell.add(qrCodeImage);

                        table.addCell(codeCell);
                        document.add(table);

                        document.close();

                        ensureDirectory(baseReportPath + subDir);
                        try (FileOutputStream fos = new FileOutputStream(pdfPath)) {
                                fos.write(baos.toByteArray());
                        }

                } catch (Exception e) {
                        throw new RuntimeException("Failed to generate ID card: " + e.getMessage());
                }

                Report report = Report.builder()
                                .studentId(request.getStudentId())
                                .reportType("ID_CARD")
                                .status("GENERATED")
                                .pdfUrl(pdfPath)
                                .generatedAt(LocalDateTime.now())
                                .build();

                Report savedId = repository.save(report);
                audit(request.getStudentId(), "REPORT_GENERATE", "SYSTEM", "REPORT_" + savedId.getId(),
                                "Type: ID_CARD");
                return savedId;
        }

        @SuppressWarnings("null")
        @Override
        public Report generateReceipt(com.scholarvault.reportservice.dto.ReceiptRequest request) {
                String subDir = "receipts/";
                String fileName = "RECEIPT_" + request.getRequestId() + "_"
                                + UUID.randomUUID().toString().substring(0, 5)
                                + ".pdf";
                String pdfPath = baseReportPath + subDir + fileName;

                try (ByteArrayOutputStream baos = new ByteArrayOutputStream()) {
                        PdfWriter writer = new PdfWriter(baos);
                        PdfDocument pdf = new PdfDocument(writer);
                        pdf.setDefaultPageSize(PageSize.A5);
                        Document document = new Document(pdf);
                        document.setMargins(20, 20, 20, 20);

                        // Receipt Header
                        document.add(new Paragraph("SCHOLARVAULT")
                                        .setBold()
                                        .setFontSize(22)
                                        .setTextAlignment(TextAlignment.CENTER)
                                        .setFontColor(ColorConstants.DARK_GRAY));

                        document.add(new Paragraph("OFFICIAL PAYMENT RECEIPT")
                                        .setBold()
                                        .setFontSize(14)
                                        .setTextAlignment(TextAlignment.CENTER)
                                        .setMarginBottom(20));

                        // Receipt Info (Table)
                        float[] columnWidths = { 40f, 60f };
                        Table table = new Table(UnitValue.createPercentArray(columnWidths));
                        table.setWidth(UnitValue.createPercentValue(100));

                        addTableRow(table, "Receipt No:", "SV-REC-" + request.getRequestId().toUpperCase());
                        addTableRow(table, "Date:", request.getDate());
                        addTableRow(table, "Student ID:", request.getStudentId());
                        addTableRow(table, "Student Name:", request.getStudentName());
                        addTableRow(table, "Request Type:", request.getRequestType());
                        addTableRow(table, "Amount Paid:", "INR " + request.getAmount());
                        addTableRow(table, "Status:", request.getPaymentStatus());
                        addTableRow(table, "Transaction ID:",
                                        request.getTransactionId() != null ? request.getTransactionId()
                                                        : "Razorpay_Order_" + request.getRequestId());

                        document.add(table);

                        document.add(new Paragraph("\nThank you for your payment.")
                                        .setFontSize(10)
                                        .setItalic()
                                        .setTextAlignment(TextAlignment.CENTER)
                                        .setMarginTop(20));

                        // Small QR for verification
                        BarcodeQRCode qrCode = new BarcodeQRCode("SV-PAYMENT-VERIFY-" + request.getRequestId());
                        Image qrCodeImage = new Image(qrCode.createFormXObject(pdf));
                        qrCodeImage.scaleToFit(60, 60);
                        qrCodeImage.setHorizontalAlignment(com.itextpdf.layout.properties.HorizontalAlignment.CENTER);
                        qrCodeImage.setMarginTop(20);
                        document.add(qrCodeImage);

                        document.add(new Paragraph("Digitally generated on " + LocalDateTime.now())
                                        .setFontSize(8)
                                        .setTextAlignment(TextAlignment.CENTER)
                                        .setFontColor(ColorConstants.GRAY));

                        document.close();

                        ensureDirectory(baseReportPath + subDir);
                        try (FileOutputStream fos = new FileOutputStream(pdfPath)) {
                                fos.write(baos.toByteArray());
                        }

                } catch (Exception e) {
                        throw new RuntimeException("Failed to generate receipt PDF: " + e.getMessage());
                }

                Report report = Report.builder()
                                .studentId(request.getStudentId())
                                .reportType("PAYMENT_RECEIPT")
                                .status("GENERATED")
                                .pdfUrl(pdfPath)
                                .generatedAt(LocalDateTime.now())
                                .build();

                Report savedReceipt = repository.save(report);
                audit(request.getStudentId(), "RECEIPT_GENERATE", "SYSTEM", "REPORT_" + savedReceipt.getId(),
                                "RequestID: " + request.getRequestId());
                return savedReceipt;
        }

        private void addTableRow(Table table, String label, String value) {
                table.addCell(new Cell().add(new Paragraph(label).setBold().setFontSize(10))
                                .setBorder(com.itextpdf.layout.borders.Border.NO_BORDER).setPaddingBottom(5));
                table.addCell(new Cell().add(new Paragraph(value).setFontSize(10))
                                .setBorder(com.itextpdf.layout.borders.Border.NO_BORDER).setPaddingBottom(5));
        }

        @Override
        public java.util.Map<String, Object> getEnrollmentStats() {
                java.util.Map<String, Object> stats = new java.util.HashMap<>();
                stats.put("2023", 120);
                stats.put("2024", 145);
                stats.put("2025", 160);
                stats.put("total", 425);
                return stats;
        }

        @Override
        public java.util.Map<String, Object> getGraduationStats() {
                java.util.Map<String, Object> stats = new java.util.HashMap<>();
                stats.put("2023", 115);
                stats.put("2024", 0);
                stats.put("totalGraduates", 115);
                stats.put("graduationRate", "95%");
                return stats;
        }

        @SuppressWarnings("null")
        @Override
        public byte[] downloadReport(String reportId) {
                Report report = repository.findById(reportId)
                                .orElseThrow(() -> new RuntimeException("Report not found"));

                try {
                        return java.nio.file.Files.readAllBytes(java.nio.file.Paths.get(report.getPdfUrl()));
                } catch (java.io.IOException e) {
                        throw new RuntimeException("Could not read report file: " + e.getMessage());
                }
        }

        private double parseDoubleValue(Object value) {
                if (value == null)
                        return 0.0;
                if (value instanceof Number)
                        return ((Number) value).doubleValue();
                try {
                        return Double.parseDouble(value.toString());
                } catch (Exception e) {
                        return 0.0;
                }
        }

        private double resolveGradePoint(java.util.Map<String, Object> course) {
                // 1. Try 'gradePoint' (singular) as per CourseResult entity
                Object gp = course.get("gradePoint");
                if (gp == null)
                        gp = course.get("gradePoints"); // Fallback to plural

                double points = parseDoubleValue(gp);

                // 2. If points is 0 but letterGrade is present, calculate it
                if (points == 0.0 && course.get("letterGrade") != null) {
                        String grade = course.get("letterGrade").toString().toUpperCase().trim();
                        switch (grade) {
                                case "O":
                                        return 10.0;
                                case "A+":
                                        return 9.0;
                                case "A":
                                        return 8.0;
                                case "B+":
                                        return 7.0;
                                case "B":
                                        return 6.0;
                                case "C":
                                        return 5.0;
                                case "P":
                                        return 4.0;
                                default:
                                        return 0.0;
                        }
                }
                return points;
        }
}
