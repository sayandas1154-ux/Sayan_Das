// ===============================
// Student Management System
// ===============================

// Load students from localStorage
let students = JSON.parse(localStorage.getItem("students")) || [];

// Edit index
let editIndex = -1;

// HTML Elements
const form = document.getElementById("studentForm");
const nameInput = document.getElementById("name");
const rollInput = document.getElementById("roll");
const courseInput = document.getElementById("course");

const table = document.getElementById("studentTable");

const searchInput = document.getElementById("search");
const filter = document.getElementById("filter");
const sort = document.getElementById("sort");

const totalStudents = document.getElementById("totalStudents"); // Correct ID
const presentCount = document.getElementById("presentCount");
const absentCount = document.getElementById("absentCount");
const leaveCount = document.getElementById("leaveCount");
const photoInput = document.getElementById("photo");

const submitBtn = document.getElementById("submitBtn");

const presentBar = document.getElementById("presentBar");
const absentBar = document.getElementById("absentBar");
const leaveBar = document.getElementById("leaveBar");

const presentPercent = document.getElementById("presentPercent");
const absentPercent = document.getElementById("absentPercent");
const leavePercent = document.getElementById("leavePercent");

// Display students on page load
displayStudents();

// Change the page into dark mode

const themeBtn = document.getElementById("themeBtn");

themeBtn.onclick = function () {

    document.body.classList.toggle("dark-mode");

    if (document.body.classList.contains("dark-mode")) {
        themeBtn.innerHTML = "☀️ Light Mode";
    } else {
        themeBtn.innerHTML = "🌙 Dark Mode";
    }

};
// ===============================
// Add / Update Student
// ===============================

form.addEventListener("submit", function (e) {

    e.preventDefault();

    let name = nameInput.value.trim();
    let roll = rollInput.value.trim();
    let course = courseInput.value.trim();

    if (name === "" || roll === "" || course === "") {
        alert("Please fill all fields.");
        return;
    }

    // Duplicate Roll Check
    let duplicate = students.find((student, index) =>
        student.roll === roll && index !== editIndex
    );

    if (duplicate) {
        alert("Roll Number already exists.");
        return;
    }
    
   if (editIndex === -1) {

    const reader = new FileReader();

    reader.onload = function () {

        students.push({
            name: name,
            roll: roll,
            course: course,
            photo: reader.result,
            attendance: "Present",
            addedOn: new Date().toLocaleString()
        });

        saveData();
        displayStudents();
        form.reset();
    };

    if (photoInput.files[0]) {
    reader.readAsDataURL(photoInput.files[0]);
    } else {
        students.push({
        name: name,
        roll: roll,
        course: course,
        photo: "",
        attendance: "Present",
        addedOn: new Date().toLocaleString()
    });

    saveData();
    displayStudents();
    form.reset();

    }
    

    return;


    } else {

        let imageData = students[editIndex].photo;
         if (document.getElementById("removePhoto").checked) {
            imageData = "";
                }

        if (photoInput.files.length > 0) {

    const reader = new FileReader();

    reader.onload = function () {

        imageData = reader.result;

        students[editIndex] = {
            name: name,
            roll: roll,
            course: course,
            photo: imageData,
            attendance: students[editIndex].attendance,
            addedOn: new Date().toLocaleString()
        };

        editIndex = -1;
        submitBtn.textContent = "Add Student";
    
        saveData();
        displayStudents();
        form.reset();
        document.getElementById("removePhoto").checked = false;
    };

    reader.readAsDataURL(photoInput.files[0]);

    return;
}

        students[editIndex] = {
            name: name,
            roll: roll,
            course: course,
            photo: imageData,
            attendance: students[editIndex].attendance,
           addedOn: new Date().toLocaleString()
        };

        editIndex = -1;

        // if (submitBtn)
            submitBtn.textContent = "Add Student";
    }


    saveData();
    displayStudents();
    form.reset();
    submitBtn.textContent = "Add Student"
    document.getElementById("removePhoto").checked = false;

});

document.getElementById("exportBtn").addEventListener("click", function () {

    if (students.length === 0) {
        alert("No student data available.");
        return;
    }

    let csv = "Sl No,Name,Roll,Course,Attendance,Added On\n";

    let data = [...students];

    if (sort.value === "name") {
        data.sort((a, b) => a.name.localeCompare(b.name));
    } else {
        data.sort((a, b) => Number(a.roll) - Number(b.roll));
    }

        data.forEach((student, index) => {
        csv += `${index + 1},${student.name},${student.roll},${student.course},${student.attendance},${student.addedOn}\n`;
    });

    const blob = new Blob([csv], { type: "text/csv" });

    const link = document.createElement("a");

    link.href = URL.createObjectURL(blob);

    link.download = "StudentData.csv";

    link.click();

});

document.getElementById("resetBtn").addEventListener("click", function () {

    if (students.length === 0) {
        alert("No student data available.");
        return;
    }

    let confirmReset = confirm("Delete all student records?");

    if (!confirmReset) return;

    students = [];

    localStorage.removeItem("students");

    displayStudents();

});

// ===============================
// Display Students
// ===============================

function displayStudents() {

    table.innerHTML = "";

    let data = [...students];

    // Search
    let keyword = searchInput.value.toLowerCase();

    data = data.filter(student =>
        student.name.toLowerCase().includes(keyword)
    );

    // Filter
    if (filter.value !== "All") {

        data = data.filter(student =>
            student.attendance === filter.value
        );

    }

    // Sort
    if (sort.value === "name") {

        data.sort((a, b) => a.name.localeCompare(b.name));

    } else {

        data.sort((a, b) => Number(a.roll) - Number(b.roll));

    }

    data.forEach((student, index) => {

        let originalIndex = students.findIndex(s =>
            s.roll === student.roll
        );

        table.innerHTML += `

        <tr>
            <td>${index + 1}</td>
            <td>
            <img src="${student.photo}"
                width="50"
                height="50"
                style="border-radius:50%; cursor:pointer;"
                onclick="showPhoto('${student.photo}')">
            </td>
            <td>${student.name}</td>

            <td>${student.roll}</td>

            <td>${student.course}</td>

            <td>

                <select onchange="changeAttendance(${originalIndex}, this.value)">

                    <option value="Present"
                    ${student.attendance === "Present" ? "selected" : ""}>
                    Present
                    </option>

                    <option value="Absent"
                    ${student.attendance === "Absent" ? "selected" : ""}>
                    Absent
                    </option>

                    <option value="Leave"
                    ${student.attendance === "Leave" ? "selected" : ""}>
                    Leave
                    </option>

                </select>

            </td>

            <td>${student.addedOn}</td>

            <td>

                <button class="editBtn"
                onclick="editStudent(${originalIndex})">
                Edit
                </button>

                <button class="deleteBtn"
                onclick="deleteStudent(${originalIndex})">
                Delete
                </button>

            </td>

        </tr>

        `;

    });

    updateDashboard();

}


// ===============================
// Edit Student
// ===============================

function editStudent(index) {

    nameInput.value = students[index].name;
    rollInput.value = students[index].roll;
    courseInput.value = students[index].course;

    editIndex = index;

    if (submitBtn)
        submitBtn.textContent = "Update Student";

    // Scroll to the Add Student form
    document.getElementById("addStudentSection").scrollIntoView({
        behavior: "smooth"

    });

}


// ===============================
// Delete Student
// ===============================

function deleteStudent(index) {

    let confirmDelete = confirm("Delete this student?");

    if (!confirmDelete) return;

    students.splice(index, 1);

    saveData();

    displayStudents();

}


// ===============================
// Attendance
// ===============================

function changeAttendance(index, value) {

    students[index].attendance = value;

    saveData();

    updateDashboard();

}


// ===============================
// Dashboard
// ===============================

function updateDashboard() {

    if (totalStudents)
        totalStudents.textContent = students.length;

    let present = students.filter(student =>
        student.attendance === "Present"
    ).length;

    let absent = students.filter(student =>
        student.attendance === "Absent"
    ).length;

    let leave = students.filter(student =>
        student.attendance === "Leave"
    ).length;

    if (presentCount)
        presentCount.textContent = present;

    if (absentCount)
        absentCount.textContent = absent;

    if (leaveCount)
        leaveCount.textContent = leave;

    let total = students.length;
    let presentPercentage = total ? (present / total) * 100 : 0;
    let absentPercentage = total ? (absent / total) * 100 : 0;
    let leavePercentage = total ? (leave / total) * 100 : 0;
    presentBar.style.width = presentPercentage + "%";
    absentBar.style.width = absentPercentage + "%";
    leaveBar.style.width = leavePercentage + "%";
    presentPercent.textContent = presentPercentage.toFixed(2) + "%";
    absentPercent.textContent = absentPercentage.toFixed(2) + "%";
    leavePercent.textContent = leavePercentage.toFixed(2) + "%";

}


// ===============================
// Save Data
// ===============================

function saveData() {

    localStorage.setItem("students", JSON.stringify(students));

}


// ===============================
// Search
// ===============================

searchInput.addEventListener("keyup", displayStudents);


// ===============================
// Filter
// ===============================

filter.addEventListener("change", displayStudents);


// ===============================
// Sort
// ===============================

sort.addEventListener("change", displayStudents);

//Show photo
function showPhoto(photo) {
    let win = window.open("", "_blank");
    win.document.write(`
        <img src="${photo}" 
             style="display: block;
                    margin: auto;
                    width: auto;
                    border-radius: 10px;">
    `);
}