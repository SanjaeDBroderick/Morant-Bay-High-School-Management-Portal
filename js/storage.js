/*
  CIT2011 Web Programming Group Project
  Group Member 1: [Sanjae Broderick] | ID: [2500984] | Lab: [Friday/8:00am]
  Group Member 2: [Jada Hall] | ID: [Student ID] | Lab: [Friday/8:00am]
  Group Member 3: [Joshua Maitland] | ID: [Student ID] | Lab: [Friday/8:00am]
  Group Member 4: [Nathaniel Stewart] | ID: [2406847] | Lab: [Friday/8:00am]
  Shared authentication and application storage initialization
*/
function initializeStorage() {
  // Initialize demo users only when no shared users array exists.
  if (!localStorage.getItem("users")) {
    localStorage.setItem("users", JSON.stringify([
      {
        username: "admin",
        password: "admin123",
        role: "administrator",
        name: "Administrator"
      },
      {
        username: "teacher1",
        password: "teacher123",
        role: "teacher",
        name: "Teacher"
      },
      {
        username: "teacher",
        password: "teacher123",
        role: "teacher",
        name: "Teacher"
      },
      {
        username: "generaluser1",
        password: "generaluser123",
        role: "general-user",
        name: "General User"
      }
    ]));
  }

  // Seed the shared student registry for any role that opens reports first.
  if (!localStorage.getItem("morantBayStudents")) {
    localStorage.setItem("morantBayStudents", JSON.stringify([
      {
        id: "STU-1001",
        name: "Aisha Campbell",
        dob: "2010-05-14",
        grade: "11",
        cohort: "2026/2027",
        status: "Active",
        email: "aisha.campbell@example.com",
        grades: { Mathematics: 82, English: 76, Biology: 88, Geography: 79, History: 84 }
      },
      {
        id: "STU-1002",
        name: "Jordan Blake",
        dob: "2011-02-22",
        grade: "10",
        cohort: "2026/2027",
        status: "Active",
        email: "jordan.blake@example.com",
        grades: { Mathematics: 71, English: 80, Biology: 74, Geography: 68, History: 77 }
      },
      {
        id: "STU-1003",
        name: "Maya Richards",
        dob: "2012-08-09",
        grade: "9",
        cohort: "2026/2027",
        status: "Inactive",
        email: "maya.richards@example.com",
        grades: { Mathematics: 64, English: 73, Biology: 70, Geography: 75, History: 69 }
      }
    ]));
  }
}

initializeStorage();
