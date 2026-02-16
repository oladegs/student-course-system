import { useState } from "react";
import Button from "react-bootstrap/Button";
import Form from "react-bootstrap/Form";
import { DataTable, Section } from "./ui.jsx";

export default function StudentDashboard({
  myCourses,
  availableCourses,
  enrollForm,
  setEnrollForm,
  switchForm,
  setSwitchForm,
  availableSections,
  onRefreshCourses,
  onEnroll,
  onDrop,
  onSwitchSection,
}) {
  const [enrollErrors, setEnrollErrors] = useState({});
  const [switchErrors, setSwitchErrors] = useState({});
  const hasEnrollErrors = Object.values(enrollErrors).some(Boolean);
  const hasSwitchErrors = Object.values(switchErrors).some(Boolean);

  const myCourseColumns = [
    { key: "courseCode", label: "Code" },
    { key: "courseName", label: "Course" },
    { key: "section", label: "Section" },
    { key: "semester", label: "Semester" },
    {
      key: "actions",
      label: "Actions",
      render: (row) => (
        <Button
          className="ghost-button"
          type="button"
          onClick={() => onDrop(row._id)}
          aria-label={`Drop ${row.courseCode} section ${row.section}`}
        >
          Drop
        </Button>
      ),
    },
  ];

  const handleEnrollSubmit = (event) => {
    event.preventDefault();
    const nextErrors = {};
    if (!enrollForm.courseId.trim()) {
      nextErrors.courseId = "Course id is required.";
    }
    setEnrollErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;
    onEnroll(event);
  };

  const handleSwitchSubmit = (event) => {
    event.preventDefault();
    const nextErrors = {};
    const courseCode = switchForm.courseCode.trim();
    const semester = switchForm.semester.trim();
    const fromSection = switchForm.fromSection.trim();
    const toSection = switchForm.toSection.trim();

    if (!courseCode) nextErrors.courseCode = "Course code is required.";
    if (!semester) nextErrors.semester = "Semester is required.";
    if (!fromSection) nextErrors.fromSection = "From section is required.";
    if (!toSection) nextErrors.toSection = "Please select a section.";

    if (
      toSection &&
      fromSection &&
      toSection.toLowerCase() === fromSection.toLowerCase()
    ) {
      nextErrors.toSection = "Choose a different section.";
    }

    if (
      toSection &&
      availableSections.length > 0 &&
      !availableSections.some(
        (section) => section.toLowerCase() === toSection.toLowerCase(),
      )
    ) {
      nextErrors.toSection = "Selected section is not available.";
    }

    setSwitchErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;
    onSwitchSection(event);
  };

  return (
    <>
      <Section
        title="My Courses"
        subtitle="Your current enrollments and quick actions."
      >
        <div className="actions-row">
          <Button
            className="ghost-button"
            onClick={onRefreshCourses}
            aria-label="Refresh my courses"
          >
            Refresh
          </Button>
        </div>
        <DataTable
          columns={myCourseColumns}
          rows={myCourses}
          ariaLabel="My enrolled courses"
          emptyText="No courses yet. Enroll using a course id."
        />
      </Section>

      <Section
        title="Enroll in a Course"
        subtitle="Choose from available courses not yet enrolled."
      >
        <Form className="grid" noValidate onSubmit={handleEnrollSubmit}>
          <Form.Group controlId="enrollCourseId">
            <Form.Label>Course</Form.Label>
            <Form.Select
              value={enrollForm.courseId}
              onChange={(event) => {
                setEnrollForm({ courseId: event.target.value });
                if (enrollErrors.courseId) {
                  setEnrollErrors((current) => ({
                    ...current,
                    courseId: undefined,
                  }));
                }
              }}
              isInvalid={Boolean(enrollErrors.courseId)}
              aria-describedby={
                enrollErrors.courseId ? "enrollCourseIdError" : undefined
              }
              required
            >
              <option value="" disabled>
                {availableCourses.length === 0
                  ? "No courses available"
                  : "Select a course"}
              </option>
              {availableCourses.map((course) => (
                <option key={course._id} value={course._id}>
                  {course.courseCode} - {course.courseName} (Sec{" "}
                  {course.section}, {course.semester})
                </option>
              ))}
            </Form.Select>
            <Form.Control.Feedback type="invalid" id="enrollCourseIdError">
              {enrollErrors.courseId}
            </Form.Control.Feedback>
            <Form.Text className="field-help">
              {availableCourses.length === 0
                ? "No available courses. Drop a course or ask admin to add more."
                : "Pick a course to enroll in."}
            </Form.Text>
          </Form.Group>
          {hasEnrollErrors ? (
            <div className="validation-summary" role="alert">
              Please correct the highlighted fields.
            </div>
          ) : null}
          <div className="actions">
            <Button className="primary-button" type="submit">
              Enroll
            </Button>
          </div>
        </Form>
      </Section>

      <Section
        title="Switch Sections"
        subtitle="Move from one section to another."
      >
        <Form className="grid" noValidate onSubmit={handleSwitchSubmit}>
          <Form.Group controlId="switchCourseCode">
            <Form.Label>Course Code</Form.Label>
            <Form.Control
              type="text"
              value={switchForm.courseCode}
              onChange={(event) => {
                setSwitchForm({
                  ...switchForm,
                  courseCode: event.target.value,
                });
                if (switchErrors.courseCode) {
                  setSwitchErrors((current) => ({
                    ...current,
                    courseCode: undefined,
                  }));
                }
              }}
              placeholder="COMP308"
              isInvalid={Boolean(switchErrors.courseCode)}
              aria-describedby={
                switchErrors.courseCode ? "switchCourseCodeError" : undefined
              }
              required
            />
            <Form.Control.Feedback type="invalid" id="switchCourseCodeError">
              {switchErrors.courseCode}
            </Form.Control.Feedback>
          </Form.Group>

          <Form.Group controlId="switchSemester">
            <Form.Label>Semester</Form.Label>
            <Form.Control
              type="text"
              value={switchForm.semester}
              onChange={(event) => {
                setSwitchForm({
                  ...switchForm,
                  semester: event.target.value,
                });
                if (switchErrors.semester) {
                  setSwitchErrors((current) => ({
                    ...current,
                    semester: undefined,
                  }));
                }
              }}
              placeholder="W26"
              isInvalid={Boolean(switchErrors.semester)}
              aria-describedby={
                switchErrors.semester ? "switchSemesterError" : undefined
              }
              required
            />
            <Form.Control.Feedback type="invalid" id="switchSemesterError">
              {switchErrors.semester}
            </Form.Control.Feedback>
          </Form.Group>

          <Form.Group controlId="switchFromSection">
            <Form.Label>From Section</Form.Label>
            <Form.Control
              type="text"
              value={switchForm.fromSection}
              onChange={(event) => {
                setSwitchForm({
                  ...switchForm,
                  fromSection: event.target.value,
                });
                if (switchErrors.fromSection) {
                  setSwitchErrors((current) => ({
                    ...current,
                    fromSection: undefined,
                  }));
                }
              }}
              placeholder="001"
              isInvalid={Boolean(switchErrors.fromSection)}
              aria-describedby={
                switchErrors.fromSection ? "switchFromSectionError" : undefined
              }
              required
            />
            <Form.Control.Feedback type="invalid" id="switchFromSectionError">
              {switchErrors.fromSection}
            </Form.Control.Feedback>
          </Form.Group>

          <Form.Group controlId="switchToSection">
            <Form.Label>To Section</Form.Label>
            <Form.Select
              value={switchForm.toSection}
              onChange={(event) => {
                setSwitchForm({
                  ...switchForm,
                  toSection: event.target.value,
                });
                if (switchErrors.toSection) {
                  setSwitchErrors((current) => ({
                    ...current,
                    toSection: undefined,
                  }));
                }
              }}
              isInvalid={Boolean(switchErrors.toSection)}
              aria-describedby={
                switchErrors.toSection ? "switchToSectionError" : undefined
              }
              required
            >
              <option value="" disabled>
                {availableSections.length === 0
                  ? "No sections found"
                  : "Select a section"}
              </option>
              {availableSections.map((section) => (
                <option key={section} value={section}>
                  {section}
                </option>
              ))}
            </Form.Select>
            <Form.Control.Feedback type="invalid" id="switchToSectionError">
              {switchErrors.toSection}
            </Form.Control.Feedback>
            <Form.Text className="field-help">
              {availableSections.length === 0
                ? "Enter course code and semester to load sections."
                : "Choose an available section from the list."}
            </Form.Text>
          </Form.Group>

          {hasSwitchErrors ? (
            <div className="validation-summary" role="alert">
              Please correct the highlighted fields.
            </div>
          ) : null}
          <div className="actions">
            <Button className="primary-button" type="submit">
              Switch Section
            </Button>
          </div>
        </Form>
      </Section>
    </>
  );
}
