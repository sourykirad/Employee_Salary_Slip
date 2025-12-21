const supabaseurl = "https://ryljoorubjzrajfcmeji.supabase.co";
const supabaseKey = "sb_publishable_m4-UytOT0Yw_XvXWNA9vcQ_oeph007Y";
const supabaseClient = supabase.createClient(supabaseurl, supabaseKey);

function safeNum(val) {
    return parseFloat(val) || 0;
}

let logoBase64 = null;

const rName = document.getElementById("rName");
const rEmpId = document.getElementById("rEmpId");
const rMonth = document.getElementById("rMonth");
const rBasic = document.getElementById("rBasic");
const rHra = document.getElementById("rHra");
const rAllowance = document.getElementById("rAllowance");
const rDeduction = document.getElementById("rDeduction");
const rNet = document.getElementById("rNet");

document.getElementById("logoInput")?.addEventListener("change", function () {
    const file = this.files[0];
    if (!file || !file.type.startsWith("image/")) return;

    const reader = new FileReader();
    reader.onload = e => {
        logoPreview.src = e.target.result;
        logoPreview.style.display = "block";
        logoBase64 = e.target.result;
    };
    reader.readAsDataURL(file);
});

function addCompanyDetail() {
    document.getElementById("extraCompanyDetails").insertAdjacentHTML(
        "beforeend",
        `<div class="dynamic-field">
            <input type="text" placeholder="Field Name (GST / Phone / Email)">
            <input type="text" placeholder="Value">
        </div>`
    );
}

function addEmployeeDetail() {
    document.getElementById("extraEmployeeDetails").insertAdjacentHTML(
        "beforeend",
        `<div class="dynamic-field">
            <input type="text" placeholder="Field Name">
            <input type="text" placeholder="Value">
        </div>`
    );
}

function addEarning() {
    document.getElementById("extraEarnings").insertAdjacentHTML(
        "beforeend",
        `<div class="dynamic-field">
            <input type="text" placeholder="Earning Name">
            <input type="number" class="earningAmount" placeholder="Amount">
        </div>`
    );
}

function addDeduction() {
    document.getElementById("extraDeduction").insertAdjacentHTML(
        "beforeend",
        `<div class="dynamic-field">
            <input type="text" placeholder="Deduction Name">
            <input type="number" class="deductionAmount" placeholder="Amount">
        </div>`
    );
}

async function generateSalary() {
    const name = document.getElementById("name").value.trim();
    const empId = document.getElementById("empId").value.trim();
    const month = document.getElementById("month").value;

    const basic = Number(document.getElementById("basic").value) || 0;
    const hra = Number(document.getElementById("hra").value) || 0;
    const allowance = Number(document.getElementById("allowance").value) || 0;
    const pf = Number(document.getElementById("pf").value) || 0;
    const tax = Number(document.getElementById("tax").value) || 0;

    let extraEarn = 0;
    document.querySelectorAll(".earningAmount").forEach(i => extraEarn += Number(i.value) || 0);

    let extraDed = 0;
    document.querySelectorAll(".deductionAmount").forEach(i => extraDed += Number(i.value) || 0);

    const gross = basic + hra + allowance + extraEarn;
    const totalDeduction = pf + tax + extraDed;
    const net = gross - totalDeduction;

    rName.innerText = name;
    rEmpId.innerText = empId;
    rMonth.innerText = month;
    rBasic.innerText = basic;
    rHra.innerText = hra;
    rAllowance.innerText = allowance + extraEarn;
    rDeduction.innerText = totalDeduction;
    rNet.innerText = net;

    await supabaseClient.from("salaries").insert([{
        name,
        emp_id: empId,
        month,
        basic,
        hra,
        allowance: allowance + extraEarn,
        pf,
        tax,
        total_deduction: totalDeduction,
        net
    }]);
}

function downloadPDF() {
    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF("p", "mm", "a4");

    const companyName = document.getElementById("companyName")?.value || "Company Name";
    const companyAddress = document.getElementById("companyAddress")?.value || "";

    if (logoBase64) {
        pdf.addImage(logoBase64, "PNG", 20, 16, 24, 24);
    }

    pdf.setFontSize(14);
    pdf.setFont("helvetica", "bold");
    pdf.text(companyName, 60, 20);

    pdf.setFontSize(10);
    pdf.setFont("helvetica", "normal");
    if (companyAddress) pdf.text(companyAddress, 60, 26);

    pdf.setFontSize(14);
    pdf.setFont("helvetica", "bold");
    pdf.text("SALARY SLIP", 160, 20);


    let yCompany = 34;
    document.querySelectorAll("#extraCompanyDetails .dynamic-field").forEach(div => {
        const k = div.children[0].value.trim();
        const v = div.children[1].value.trim();
        if (k && v) {
            pdf.setFontSize(9);
            pdf.text(`${k}: ${v}`, 60, yCompany);
            yCompany += 5;
        }
    });

    pdf.setFontSize(10);
    pdf.text(`Employee ID / Name : ${rEmpId.innerText} | ${rName.innerText}`, 20, 54);
    pdf.text(`Pay Period : ${rMonth.innerText}`, 20, 60);
    pdf.text(`Pay Date   : ${new Date().toLocaleDateString()}`, 20, 66);


    pdf.setFillColor(220, 235, 245);
    pdf.rect(140, 40, 50, 28, "F");

    pdf.setFontSize(10);
    pdf.text("Total Net Payable", 145, 48);
    pdf.setFontSize(14);
    pdf.text(`Rs. ${rNet.innerText}`, 145, 58);

    let y = 75;
    pdf.setFontSize(11);
    pdf.setFont("helvetica", "bold");

    pdf.text("EARNINGS", 20, y);
    pdf.text("AMOUNT", 85, y);
    pdf.text("DEDUCTIONS", 120, y);
    pdf.text("AMOUNT", 175, y);

    pdf.line(20, y + 2, 190, y + 2);

    pdf.setFontSize(10);
    pdf.setFont("helvetica", "normal");
    y += 10;

    pdf.text("Basic Salary", 20, y);
    pdf.text(`Rs. ${rBasic.innerText}`, 85, y);

    pdf.text("Provident Fund", 120, y);
    pdf.text(`Rs. ${safeNum(document.getElementById("pf").value)}`, 175, y);

    y += 7;
    pdf.text("House Rent Allowance", 20, y);
    pdf.text(`Rs. ${rHra.innerText}`, 85, y);

    pdf.text("Income Tax", 120, y);
    pdf.text(`Rs. ${safeNum(document.getElementById("tax").value)}`, 175, y);

    y += 7;
    pdf.text("Other Allowance", 20, y);
    pdf.text(`Rs. ${rAllowance.innerText}`, 85, y);

    y += 10;
    pdf.setFillColor(230, 240, 250);
    pdf.rect(20, y - 5, 170, 8, "F");

    const gross = safeNum(rBasic.innerText) + safeNum(rHra.innerText) + safeNum(rAllowance.innerText);

    pdf.setFont("helvetica", "bold");
    pdf.text("Gross Earnings", 20, y);
    pdf.text(`Rs. ${gross}`, 85, y);

    pdf.text("Total Deductions", 120, y);
    pdf.text(`Rs. ${rDeduction.innerText}`, 175, y);

    y += 20;
    pdf.setFillColor(220, 235, 245);
    pdf.rect(20, y, 170, 14, "F");

    pdf.setFontSize(12);
    pdf.text("TOTAL NET PAYABLE", 22, y + 9);
    pdf.text(`Rs. ${rNet.innerText}`, 175, y + 9);

    y += 25;
    pdf.setFontSize(10);
    pdf.setFont("helvetica", "italic");
    pdf.text("-- This is a system-generated document --", 105, y, { align: "center" });

    pdf.save("Salary_Slip.pdf");
}
