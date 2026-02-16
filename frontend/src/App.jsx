import { useEffect, useMemo, useState } from "react";
import { authApi, courseApi, studentApi } from "./api.js";
import { Notice } from "./components/ui.jsx";
import Header from "./components/Header.jsx";
import LoginForm from "./components/LoginForm.jsx";
import StudentDashboard from "./components/StudentDashboard.jsx";
import AdminDashboard from "./components/AdminDashboard.jsx";
import AccessibilityChecklist from "./components/AccessibilityChecklist.jsx";

const EMPTY_LOGIN = { studentNumber: "", password: "", role: "student" };
const EMPTY_COURSE = {
  courseCode: "",
  courseName: "",
  section: "",
  semester: "",
};
const EMPTY_SWITCH = {
  courseCode: "",
  semester: "",
  fromSection: "",
  toSection: "",
};
const EMPTY_ENROLL = { courseId: "" };
const EMPTY_STUDENTS_IN_COURSE = { courseId: "" };
const EMPTY_STUDENT = {
  studentNumber: "",
  password: "",
  firstName: "",
  lastName: "",
  address: "",
  city: "",
  phone: "",
  email: "",
  program: "",
  strongestSkill: "",
  graduationYear: "",
  role: "student",
};

export default function App() {
  const [user, setUser] = useState(null);
  const [status, setStatus] = useState("idle");
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  const [loginForm, setLoginForm] = useState(EMPTY_LOGIN);
  const [myCourses, setMyCourses] = useState([]);
  const [allCourses, setAllCourses] = useState([]);
  const [availableCourses, setAvailableCourses] = useState([]);
  const [students, setStudents] = useState([]);
  const [studentsInCourse, setStudentsInCourse] = useState([]);
  const [availableSections, setAvailableSections] = useState([]);

  const [courseForm, setCourseForm] = useState(EMPTY_COURSE);
  const [switchForm, setSwitchForm] = useState(EMPTY_SWITCH);
  const [enrollForm, setEnrollForm] = useState(EMPTY_ENROLL);
  const [studentsInCourseForm, setStudentsInCourseForm] = useState(
    EMPTY_STUDENTS_IN_COURSE,
  );
  const [studentForm, setStudentForm] = useState(EMPTY_STUDENT);

  const roleLabel = useMemo(() => {
    if (!user) return "";
    return user.role === "admin" ? "Admin" : "Student";
  }, [user]);

  useEffect(() => {
    setStatus("loading");
    authApi
      .me()
      .then((data) => setUser(data))
      .catch(() => {})
      .finally(() => setStatus("idle"));
  }, []);

  useEffect(() => {
    if (!user) return;
    loadMyCourses();
    if (user.role === "admin") {
      loadAllCourses();
      loadStudents();
    } else {
      loadAllCourses({ silent: true });
      loadAvailableCourses();
    }
  }, [user]);

  async function handleLogin(event) {
    event.preventDefault();
    setError("");
    setNotice("");
    try {
      setStatus("loading");
      const data = await authApi.login(loginForm);
      if (loginForm.role === "admin" && data.user.role !== "admin") {
        try {
          await authApi.logout();
        } catch {}
        setUser(null);
        setError("Sorry, you need admin privileges.");
        setLoginForm({ ...EMPTY_LOGIN, role: "student" });
        return;
      }
      setUser(data.user);
      setLoginForm(EMPTY_LOGIN);
      setNotice("Welcome back. You are signed in.");
    } catch (err) {
      setError(err.message);
    } finally {
      setStatus("idle");
    }
  }

  async function handleLogout() {
    setError("");
    setNotice("");
    try {
      setStatus("loading");
      await authApi.logout();
      setUser(null);
      setMyCourses([]);
      setAllCourses([]);
      setStudents([]);
      setStudentsInCourse([]);
      setNotice("You have been signed out.");
    } catch (err) {
      setError(err.message);
    } finally {
      setStatus("idle");
    }
  }

  async function loadMyCourses() {
    try {
      const data = await courseApi.listMine();
      setMyCourses(data.courses || []);
    } catch (err) {
      setError(err.message);
    }
  }

  async function loadAllCourses({ silent = false } = {}) {
    try {
      const data = await courseApi.listAll();
      setAllCourses(data.courses || []);
    } catch (err) {
      if (!silent) setError(err.message);
    }
  }

  async function loadAvailableCourses() {
    try {
      const data = await courseApi.listAvailable();
      setAvailableCourses(data.courses || []);
    } catch (err) {
      setAvailableCourses([]);
      setError(err.message);
    }
  }

  async function loadStudents() {
    try {
      const data = await studentApi.listAll();
      setStudents(data.students || []);
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleCreateCourse(event) {
    event.preventDefault();
    setError("");
    setNotice("");
    try {
      await courseApi.create(courseForm);
      setCourseForm(EMPTY_COURSE);
      setNotice("Course offering created.");
      await loadAllCourses();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleEnroll(event) {
    event.preventDefault();
    setError("");
    setNotice("");
    try {
      await courseApi.enroll(enrollForm.courseId.trim());
      setEnrollForm(EMPTY_ENROLL);
      setNotice("Enrolled successfully.");
      await loadMyCourses();
      await loadAvailableCourses();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDrop(courseId) {
    setError("");
    setNotice("");
    try {
      await courseApi.drop(courseId);
      setNotice("Course dropped.");
      await loadMyCourses();
      await loadAvailableCourses();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleSwitchSection(event) {
    event.preventDefault();
    setError("");
    setNotice("");
    try {
      await courseApi.switchSection({
        ...switchForm,
        courseCode: switchForm.courseCode.trim(),
        semester: switchForm.semester.trim(),
      });
      setSwitchForm(EMPTY_SWITCH);
      setNotice("Section switched.");
      await loadMyCourses();
      await loadAvailableCourses();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleCreateStudent(event) {
    event.preventDefault();
    setError("");
    setNotice("");
    try {
      const payload = {
        ...studentForm,
        graduationYear: studentForm.graduationYear
          ? Number(studentForm.graduationYear)
          : null,
      };
      await studentApi.create(payload);
      setStudentForm(EMPTY_STUDENT);
      setNotice("Student added.");
      await loadStudents();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleStudentsInCourse(event) {
    event.preventDefault();
    setError("");
    setNotice("");
    try {
      const data = await courseApi.studentsInCourse(
        studentsInCourseForm.courseId.trim(),
      );
      setStudentsInCourse(data.students || []);
      setNotice("Students loaded for selected course.");
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    if (!user || user.role !== "student") return;
    const courseCode = switchForm.courseCode.trim();
    const semester = switchForm.semester.trim();
    if (!courseCode || !semester) {
      setAvailableSections([]);
      return;
    }

    let cancelled = false;
    courseApi
      .listSections(courseCode, semester)
      .then((data) => {
        if (cancelled) return;
        const sections = (data.sections || []).filter(
          (section) =>
            section &&
            section.toLowerCase() !==
              switchForm.fromSection.trim().toLowerCase(),
        );
        setAvailableSections(sections);
      })
      .catch(() => {
        if (cancelled) return;
        setAvailableSections([]);
      });

    return () => {
      cancelled = true;
    };
  }, [
    user,
    switchForm.courseCode,
    switchForm.semester,
    switchForm.fromSection,
  ]);

  return (
    <div className="page">
      <Header
        user={user}
        roleLabel={roleLabel}
        onLogout={handleLogout}
        loading={status === "loading"}
      />

      <main id="main-content" tabIndex="-1">
        <Notice message={notice} tone="success" />
        <Notice message={error} tone="error" />

        {!user ? (
          <LoginForm
            loginForm={loginForm}
            setLoginForm={setLoginForm}
            onLogin={handleLogin}
            loading={status === "loading"}
          />
        ) : null}

        {user?.role === "student" ? (
          <StudentDashboard
            myCourses={myCourses}
            availableCourses={availableCourses}
            enrollForm={enrollForm}
            setEnrollForm={setEnrollForm}
            switchForm={switchForm}
            setSwitchForm={setSwitchForm}
            availableSections={availableSections}
            onRefreshCourses={loadMyCourses}
            onEnroll={handleEnroll}
            onDrop={handleDrop}
            onSwitchSection={handleSwitchSection}
          />
        ) : null}

        {user?.role === "admin" ? (
          <AdminDashboard
            courseForm={courseForm}
            setCourseForm={setCourseForm}
            allCourses={allCourses}
            students={students}
            studentsInCourse={studentsInCourse}
            studentsInCourseForm={studentsInCourseForm}
            setStudentsInCourseForm={setStudentsInCourseForm}
            studentForm={studentForm}
            setStudentForm={setStudentForm}
            onCreateCourse={handleCreateCourse}
            onRefreshCourses={loadAllCourses}
            onCreateStudent={handleCreateStudent}
            onRefreshStudents={loadStudents}
            onLoadStudentsInCourse={handleStudentsInCourse}
          />
        ) : null}

        <AccessibilityChecklist />
      </main>
    </div>
  );
}
