/* Salary Management Portal - JavaScript */

const supabaseurl = "https://ryljoorubjzrajfcmeji.supabase.co"
const supabaseKey = "sb_publishable_m4-UytOT0Yw_XvXWNA9vcQ_oeph007Y"


// Initialize Supabase client (ensure the Supabase script is loaded before this file)
const supabaseClient = supabase.createClient(supabaseurl, supabaseKey);




async function generateSalary() {

    const name = document.getElementById("name").value.trim();
    const empId = document.getElementById("empId").value.trim();
    const month = document.getElementById("month").value;

    const basic = Number(document.getElementById("basic").value) || 0;
    const hra = Number(document.getElementById("hra").value) || 0;
    const allowance = Number(document.getElementById("allowance").value) || 0;

    const pf = Number(document.getElementById("pf").value) || 0;
    const tax = Number(document.getElementById("tax").value) || 0;

    if (name === "" || empId === "" || month === "") {
        alert("Please fill all Employee Details");
        return;
    }

    if (basic <= 0) {
        alert("Basic Salary must be greater than 0");
        return;
    }

    const grossSalary = basic + hra + allowance;
    const totalDeduction = pf + tax;
    const netSalary = grossSalary - totalDeduction;

    document.getElementById("rName").innerText = name;
    document.getElementById("rEmpId").innerText = empId;
    document.getElementById("rMonth").innerText = month;
    document.getElementById("rBasic").innerText = basic;
    document.getElementById("rHra").innerText = hra;
    document.getElementById("rAllowance").innerText = allowance;
    document.getElementById("rDeduction").innerText = totalDeduction;
    document.getElementById("rNet").innerText = netSalary;

    // Insert row into Supabase table `salaries`
    try {
        const { data, error } = await supabaseClient.from('salaries').insert([{
            name,
            emp_id: empId,
            month,
            basic,
            hra,
            allowance,
            pf,
            tax,
            gross: grossSalary,
            total_deduction: totalDeduction,
            net: netSalary
        }]);

        if (error) {
            console.error('Supabase insert error', error);
            alert('Failed to save salary to database: ' + error.message);
        } else {
            alert('Salary saved to database.');
        }
    } catch (err) {
        console.error(err);
        alert('Unexpected error saving to database. See console.');
    }
}

function downloadPDF() {

    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF();

    pdf.setFontSize(18);
    pdf.text("Salary Management Portal", 55, 15);

    pdf.setFontSize(12);
    pdf.text("Employee Name : " + rName.innerText, 20, 40);
    pdf.text("Employee ID   : " + rEmpId.innerText, 20, 50);
    pdf.text("Month         : " + rMonth.innerText, 20, 60);

    pdf.line(20, 65, 190, 65);

    pdf.text("Basic Salary        : INR " + rBasic.innerText, 20, 80);
    pdf.text("House Rent Allowance: INR " + rHra.innerText, 20, 90);
    pdf.text("Other Allowance     : INR " + rAllowance.innerText, 20, 100);
    pdf.text("Total Deduction     : INR " + rDeduction.innerText, 20, 115);

    pdf.line(20, 120, 190, 120);

    pdf.setFontSize(14);
    pdf.text("Net Salary : INR " + rNet.innerText, 20, 135);

    pdf.save("Salary_Management_Portal.pdf");
}
