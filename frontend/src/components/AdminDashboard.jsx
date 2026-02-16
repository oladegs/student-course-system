import { useState } from "react";
import Button from "react-bootstrap/Button";
import Form from "react-bootstrap/Form";
import { DataTable, Section } from "./ui.jsx";

const emailPattern = /^\S+@\S+\.\S+$/;
const phonePattern = /^[0-9+()\-\s]{7,}$/;

export default function AdminDashboard({
  courseForm,
  setCourseForm,
  allCourses,
  students,
  studentsInCourse,
  studentsInCourseForm,
  setStudentsInCourseForm,
  studentForm,
  setStudentForm,
  onCreateCourse,
  onRefreshCourses,
  onCreateStudent,
  onRefreshStudents,
  onLoadStudentsInCourse,
}) {
  const [courseErrors, setCourseErrors] = useState({});
  const [studentErrors, setStudentErrors] = useState({});
  const [courseLookupErrors, setCourseLookupErrors] = useState({});
  const hasCourseErrors = Object.values(courseErrors).some(Boolean);
  const hasStudentErrors = Object.values(studentErrors).some(Boolean);
  const hasCourseLookupErrors = Object.values(courseLookupErrors).some(Boolean);
  const [courseSearch, setCourseSearch] = useState("");
  const [studentSearch, setStudentSearch] = useState("");

  const courseColumns = [
    { key: "courseCode", label: "Code" },
    { key: "courseName", label: "Course" },
    { key: "section", label: "Section" },
    { key: "semester", label: "Semester" },
    { key: "_id", label: "Course Id" },
  ];

  const studentColumns = [
    { key: "studentNumber", label: "Student #" },
    { key: "firstName", label: "First Name" },
    { key: "lastName", label: "Last Name" },
    { key: "email", label: "Email" },
    { key: "program", label: "Program" },
    { key: "role", label: "Role" },
  ];

  const studentsInCourseColumns = [
    { key: "studentNumber", label: "Student #" },
    { key: "firstName", label: "First Name" },
    { key: "lastName", label: "Last Name" },
    { key: "email", label: "Email" },
    { key: "program", label: "Program" },
  ];

  const normalizedCourseSearch = courseSearch.trim().toLowerCase();
  const normalizedStudentSearch = studentSearch.trim().toLowerCase();
  const filteredCourses =
    normalizedCourseSearch.length === 0
      ? allCourses
      : allCourses.filter((course) =>
          [
            course.courseCode,
            course.courseName,
            course.section,
            course.semester,
          ]
            .filter(Boolean)
            .some((value) =>
              String(value).toLowerCase().includes(normalizedCourseSearch),
            ),
        );

  const filteredStudents =
    normalizedStudentSearch.length === 0
      ? students
      : students.filter((student) =>
          [
            student.studentNumber,
            student.firstName,
            student.lastName,
            student.email,
            student.program,
            student.role,
          ]
            .filter(Boolean)
            .some((value) =>
              String(value).toLowerCase().includes(normalizedStudentSearch),
            ),
        );


  const handleCreateCourseSubmit = (event) => {
    event.preventDefault();
    const nextErrors = {};
    if (!courseForm.courseCode.trim())
      nextErrors.courseCode = "Course code is required.";
    if (!courseForm.courseName.trim())
      nextErrors.courseName = "Course name is required.";
    if (!courseForm.section.trim()) nextErrors.section = "Section is required.";
    if (!courseForm.semester.trim())
      nextErrors.semester = "Semester is required.";

    setCourseErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;
    onCreateCourse(event);
  };

  const handleCreateStudentSubmit = (event) => {
    event.preventDefault();
    const nextErrors = {};
    const email = studentForm.email.trim();
    const phone = studentForm.phone.trim();
    const graduationYear = studentForm.graduationYear;

    if (!studentForm.studentNumber.trim())
      nextErrors.studentNumber = "Student number is required.";
    if (!studentForm.password.trim())
      nextErrors.password = "Password is required.";
    if (!studentForm.firstName.trim())
      nextErrors.firstName = "First name is required.";
    if (!studentForm.lastName.trim())
      nextErrors.lastName = "Last name is required.";
    if (!studentForm.address.trim())
      nextErrors.address = "Address is required.";
    if (!studentForm.city.trim()) nextErrors.city = "City is required.";
    if (!phone) nextErrors.phone = "Phone number is required.";
    if (!email) nextErrors.email = "Email is required.";
    if (!studentForm.program.trim())
      nextErrors.program = "Program is required.";

    if (email && !emailPattern.test(email)) {
      nextErrors.email = "Enter a valid email address.";
    }

    if (phone && !phonePattern.test(phone)) {
      nextErrors.phone = "Enter a valid phone number.";
    }

    if (graduationYear) {
      const yearNumber = Number(graduationYear);
      if (Number.isNaN(yearNumber) || yearNumber < 2000 || yearNumber > 2100) {
        nextErrors.graduationYear =
          "Graduation year must be between 2000-2100.";
      }
    }

    setStudentErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;
    onCreateStudent(event);
  };

  const handleStudentsInCourseSubmit = (event) => {
    event.preventDefault();
    const nextErrors = {};
    if (!studentsInCourseForm.courseId.trim()) {
      nextErrors.courseId = "Course id is required.";
    }
    setCourseLookupErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;
    onLoadStudentsInCourse(event);
  };

  return (
    <>
      <Section
        title="Create Course Offering"
        subtitle="Define a course, its section, and semester."
      >
        <Form className="grid" noValidate onSubmit={handleCreateCourseSubmit}>
          <Form.Group controlId="courseCode">
            <Form.Label>Course Code</Form.Label>
            <Form.Control
              type="text"
              value={courseForm.courseCode}
              onChange={(event) => {
                setCourseForm({
                  ...courseForm,
                  courseCode: event.target.value,
                });
                if (courseErrors.courseCode) {
                  setCourseErrors((current) => ({
                    ...current,
                    courseCode: undefined,
                  }));
                }
              }}
              placeholder="COMP308"
              isInvalid={Boolean(courseErrors.courseCode)}
              aria-describedby={
                courseErrors.courseCode ? "courseCodeError" : undefined
              }
              required
            />
            <Form.Control.Feedback type="invalid" id="courseCodeError">
              {courseErrors.courseCode}
            </Form.Control.Feedback>
          </Form.Group>

          <Form.Group controlId="courseName">
            <Form.Label>Course Name</Form.Label>
            <Form.Control
              type="text"
              value={courseForm.courseName}
              onChange={(event) => {
                setCourseForm({
                  ...courseForm,
                  courseName: event.target.value,
                });
                if (courseErrors.courseName) {
                  setCourseErrors((current) => ({
                    ...current,
                    courseName: undefined,
                  }));
                }
              }}
              placeholder="Emerging Technologies"
              isInvalid={Boolean(courseErrors.courseName)}
              aria-describedby={
                courseErrors.courseName ? "courseNameError" : undefined
              }
              required
            />
            <Form.Control.Feedback type="invalid" id="courseNameError">
              {courseErrors.courseName}
            </Form.Control.Feedback>
          </Form.Group>

          <Form.Group controlId="courseSection">
            <Form.Label>Section</Form.Label>
            <Form.Control
              type="text"
              value={courseForm.section}
              onChange={(event) => {
                setCourseForm({
                  ...courseForm,
                  section: event.target.value,
                });
                if (courseErrors.section) {
                  setCourseErrors((current) => ({
                    ...current,
                    section: undefined,
                  }));
                }
              }}
              placeholder="001"
              isInvalid={Boolean(courseErrors.section)}
              aria-describedby={
                courseErrors.section ? "courseSectionError" : undefined
              }
              required
            />
            <Form.Control.Feedback type="invalid" id="courseSectionError">
              {courseErrors.section}
            </Form.Control.Feedback>
          </Form.Group>

          <Form.Group controlId="courseSemester">
            <Form.Label>Semester</Form.Label>
            <Form.Control
              type="text"
              value={courseForm.semester}
              onChange={(event) => {
                setCourseForm({
                  ...courseForm,
                  semester: event.target.value,
                });
                if (courseErrors.semester) {
                  setCourseErrors((current) => ({
                    ...current,
                    semester: undefined,
                  }));
                }
              }}
              placeholder="W26"
              isInvalid={Boolean(courseErrors.semester)}
              aria-describedby={
                courseErrors.semester ? "courseSemesterError" : undefined
              }
              required
            />
            <Form.Control.Feedback type="invalid" id="courseSemesterError">
              {courseErrors.semester}
            </Form.Control.Feedback>
          </Form.Group>
          {hasCourseErrors ? (
            <div className="validation-summary" role="alert">
              Please correct the highlighted fields.
            </div>
          ) : null}
          <div className="actions">
            <Button className="primary-button" type="submit">
              Create Course
            </Button>
          </div>
        </Form>
      </Section>

      <Section
        title="All Courses"
        subtitle="Copy the course id to share with students."
      >
        <div className="search-row">
          <Form.Group controlId="courseSearch">
            <Form.Label>Search Courses</Form.Label>
            <Form.Control
              type="text"
              value={courseSearch}
              onChange={(event) => setCourseSearch(event.target.value)}
              placeholder="Search by code, name, section, or semester"
            />
          </Form.Group>
        </div>
        <div className="actions-row">
          <Button
            className="ghost-button"
            onClick={onRefreshCourses}
            aria-label="Refresh course list"
          >
            Refresh
          </Button>
        </div>
        <DataTable
          columns={courseColumns}
          rows={filteredCourses}
          ariaLabel="All courses"
          emptyText="No courses created yet."
        />
      </Section>

      <Section
        title="Add a Student"
        subtitle="Create student or admin accounts."
      >
        <Form className="grid" noValidate onSubmit={handleCreateStudentSubmit}>
          <Form.Group controlId="studentNumber">
            <Form.Label>Student Number</Form.Label>
            <Form.Control
              type="text"
              value={studentForm.studentNumber}
              onChange={(event) => {
                setStudentForm({
                  ...studentForm,
                  studentNumber: event.target.value,
                });
                if (studentErrors.studentNumber) {
                  setStudentErrors((current) => ({
                    ...current,
                    studentNumber: undefined,
                  }));
                }
              }}
              isInvalid={Boolean(studentErrors.studentNumber)}
              aria-describedby={
                studentErrors.studentNumber ? "studentNumberError" : undefined
              }
              required
            />
            <Form.Control.Feedback type="invalid" id="studentNumberError">
              {studentErrors.studentNumber}
            </Form.Control.Feedback>
          </Form.Group>

          <Form.Group controlId="studentPassword">
            <Form.Label>Password</Form.Label>
            <Form.Control
              type="password"
              value={studentForm.password}
              onChange={(event) => {
                setStudentForm({
                  ...studentForm,
                  password: event.target.value,
                });
                if (studentErrors.password) {
                  setStudentErrors((current) => ({
                    ...current,
                    password: undefined,
                  }));
                }
              }}
              isInvalid={Boolean(studentErrors.password)}
              aria-describedby={
                studentErrors.password ? "studentPasswordError" : undefined
              }
              required
            />
            <Form.Control.Feedback type="invalid" id="studentPasswordError">
              {studentErrors.password}
            </Form.Control.Feedback>
          </Form.Group>

          <Form.Group controlId="studentFirstName">
            <Form.Label>First Name</Form.Label>
            <Form.Control
              type="text"
              value={studentForm.firstName}
              onChange={(event) => {
                setStudentForm({
                  ...studentForm,
                  firstName: event.target.value,
                });
                if (studentErrors.firstName) {
                  setStudentErrors((current) => ({
                    ...current,
                    firstName: undefined,
                  }));
                }
              }}
              isInvalid={Boolean(studentErrors.firstName)}
              aria-describedby={
                studentErrors.firstName ? "studentFirstNameError" : undefined
              }
              required
            />
            <Form.Control.Feedback type="invalid" id="studentFirstNameError">
              {studentErrors.firstName}
            </Form.Control.Feedback>
          </Form.Group>

          <Form.Group controlId="studentLastName">
            <Form.Label>Last Name</Form.Label>
            <Form.Control
              type="text"
              value={studentForm.lastName}
              onChange={(event) => {
                setStudentForm({
                  ...studentForm,
                  lastName: event.target.value,
                });
                if (studentErrors.lastName) {
                  setStudentErrors((current) => ({
                    ...current,
                    lastName: undefined,
                  }));
                }
              }}
              isInvalid={Boolean(studentErrors.lastName)}
              aria-describedby={
                studentErrors.lastName ? "studentLastNameError" : undefined
              }
              required
            />
            <Form.Control.Feedback type="invalid" id="studentLastNameError">
              {studentErrors.lastName}
            </Form.Control.Feedback>
          </Form.Group>

          <Form.Group controlId="studentAddress">
            <Form.Label>Address</Form.Label>
            <Form.Control
              type="text"
              value={studentForm.address}
              onChange={(event) => {
                setStudentForm({
                  ...studentForm,
                  address: event.target.value,
                });
                if (studentErrors.address) {
                  setStudentErrors((current) => ({
                    ...current,
                    address: undefined,
                  }));
                }
              }}
              isInvalid={Boolean(studentErrors.address)}
              aria-describedby={
                studentErrors.address ? "studentAddressError" : undefined
              }
              required
            />
            <Form.Control.Feedback type="invalid" id="studentAddressError">
              {studentErrors.address}
            </Form.Control.Feedback>
          </Form.Group>

          <Form.Group controlId="studentCity">
            <Form.Label>City</Form.Label>
            <Form.Control
              type="text"
              value={studentForm.city}
              onChange={(event) => {
                setStudentForm({
                  ...studentForm,
                  city: event.target.value,
                });
                if (studentErrors.city) {
                  setStudentErrors((current) => ({
                    ...current,
                    city: undefined,
                  }));
                }
              }}
              isInvalid={Boolean(studentErrors.city)}
              aria-describedby={
                studentErrors.city ? "studentCityError" : undefined
              }
              required
            />
            <Form.Control.Feedback type="invalid" id="studentCityError">
              {studentErrors.city}
            </Form.Control.Feedback>
          </Form.Group>

          <Form.Group controlId="studentPhone">
            <Form.Label>Phone</Form.Label>
            <Form.Control
              type="tel"
              value={studentForm.phone}
              onChange={(event) => {
                setStudentForm({
                  ...studentForm,
                  phone: event.target.value,
                });
                if (studentErrors.phone) {
                  setStudentErrors((current) => ({
                    ...current,
                    phone: undefined,
                  }));
                }
              }}
              isInvalid={Boolean(studentErrors.phone)}
              aria-describedby={
                studentErrors.phone ? "studentPhoneError" : undefined
              }
              required
            />
            <Form.Control.Feedback type="invalid" id="studentPhoneError">
              {studentErrors.phone}
            </Form.Control.Feedback>
          </Form.Group>

          <Form.Group controlId="studentEmail">
            <Form.Label>Email</Form.Label>
            <Form.Control
              type="email"
              value={studentForm.email}
              onChange={(event) => {
                setStudentForm({
                  ...studentForm,
                  email: event.target.value,
                });
                if (studentErrors.email) {
                  setStudentErrors((current) => ({
                    ...current,
                    email: undefined,
                  }));
                }
              }}
              isInvalid={Boolean(studentErrors.email)}
              aria-describedby={
                studentErrors.email ? "studentEmailError" : undefined
              }
              required
            />
            <Form.Control.Feedback type="invalid" id="studentEmailError">
              {studentErrors.email}
            </Form.Control.Feedback>
          </Form.Group>

          <Form.Group controlId="studentProgram">
            <Form.Label>Program</Form.Label>
            <Form.Control
              type="text"
              value={studentForm.program}
              onChange={(event) => {
                setStudentForm({
                  ...studentForm,
                  program: event.target.value,
                });
                if (studentErrors.program) {
                  setStudentErrors((current) => ({
                    ...current,
                    program: undefined,
                  }));
                }
              }}
              isInvalid={Boolean(studentErrors.program)}
              aria-describedby={
                studentErrors.program ? "studentProgramError" : undefined
              }
              required
            />
            <Form.Control.Feedback type="invalid" id="studentProgramError">
              {studentErrors.program}
            </Form.Control.Feedback>
          </Form.Group>

          <Form.Group controlId="studentStrongestSkill">
            <Form.Label>Strongest Skill</Form.Label>
            <Form.Control
              type="text"
              value={studentForm.strongestSkill}
              onChange={(event) =>
                setStudentForm({
                  ...studentForm,
                  strongestSkill: event.target.value,
                })
              }
              placeholder="React, Node.js, UI/UX"
            />
          </Form.Group>

          <Form.Group controlId="studentGraduationYear">
            <Form.Label>Graduation Year</Form.Label>
            <Form.Control
              type="number"
              value={studentForm.graduationYear}
              onChange={(event) => {
                setStudentForm({
                  ...studentForm,
                  graduationYear: event.target.value,
                });
                if (studentErrors.graduationYear) {
                  setStudentErrors((current) => ({
                    ...current,
                    graduationYear: undefined,
                  }));
                }
              }}
              placeholder="2027"
              min="2000"
              max="2100"
              isInvalid={Boolean(studentErrors.graduationYear)}
              aria-describedby={
                studentErrors.graduationYear
                  ? "studentGraduationYearError"
                  : undefined
              }
            />
            <Form.Control.Feedback
              type="invalid"
              id="studentGraduationYearError"
            >
              {studentErrors.graduationYear}
            </Form.Control.Feedback>
          </Form.Group>

          <Form.Group controlId="studentRole">
            <Form.Label>Role</Form.Label>
            <Form.Select
              value={studentForm.role}
              onChange={(event) =>
                setStudentForm({
                  ...studentForm,
                  role: event.target.value,
                })
              }
            >
              <option value="student">Student</option>
              <option value="admin">Admin</option>
            </Form.Select>
          </Form.Group>

          {hasStudentErrors ? (
            <div className="validation-summary" role="alert">
              Please correct the highlighted fields.
            </div>
          ) : null}
          <div className="actions">
            <Button className="primary-button" type="submit">
              Add Student
            </Button>
          </div>
        </Form>
      </Section>

      <Section title="All Students" subtitle="Current registered users.">
        <div className="search-row">
          <Form.Group controlId="studentSearch">
            <Form.Label>Search Students</Form.Label>
            <Form.Control
              type="text"
              value={studentSearch}
              onChange={(event) => setStudentSearch(event.target.value)}
              placeholder="Search by name, email, program, or role"
            />
          </Form.Group>
        </div>
        <div className="actions-row">
          <Button
            className="ghost-button"
            onClick={onRefreshStudents}
            aria-label="Refresh student list"
          >
            Refresh
          </Button>
        </div>
        <DataTable
          columns={studentColumns}
          rows={filteredStudents}
          ariaLabel="All students"
          emptyText="No students registered yet."
        />
      </Section>

      <Section
        title="Students in a Course"
        subtitle="Provide a course id to see enrolled students."
      >
        <Form
          className="grid"
          noValidate
          onSubmit={handleStudentsInCourseSubmit}
        >
          <Form.Group controlId="studentsInCourseId">
            <Form.Label>Course Id</Form.Label>
            <Form.Control
              type="text"
              value={studentsInCourseForm.courseId}
              onChange={(event) => {
                setStudentsInCourseForm({
                  courseId: event.target.value,
                });
                if (courseLookupErrors.courseId) {
                  setCourseLookupErrors((current) => ({
                    ...current,
                    courseId: undefined,
                  }));
                }
              }}
              placeholder="65b0fa..."
              isInvalid={Boolean(courseLookupErrors.courseId)}
              aria-describedby={
                courseLookupErrors.courseId
                  ? "studentsInCourseIdError"
                  : undefined
              }
              required
            />
            <Form.Control.Feedback type="invalid" id="studentsInCourseIdError">
              {courseLookupErrors.courseId}
            </Form.Control.Feedback>
          </Form.Group>
          {hasCourseLookupErrors ? (
            <div className="validation-summary" role="alert">
              Please correct the highlighted fields.
            </div>
          ) : null}
          <div className="actions">
            <Button className="primary-button" type="submit">
              Load Students
            </Button>
          </div>
        </Form>
        <DataTable
          columns={studentsInCourseColumns}
          rows={studentsInCourse}
          ariaLabel="Students in selected course"
          emptyText="No students found for this course."
        />
      </Section>
    </>
  );
}
