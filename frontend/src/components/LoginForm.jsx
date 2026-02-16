import { useState } from "react";
import Button from "react-bootstrap/Button";
import Form from "react-bootstrap/Form";
import { Section } from "./ui.jsx";

export default function LoginForm({ loginForm, setLoginForm, onLogin, loading }) {
  const [errors, setErrors] = useState({});
  const hasErrors = Object.values(errors).some(Boolean);

  const handleSubmit = (event) => {
    event.preventDefault();
    const nextErrors = {};

    if (!loginForm.studentNumber.trim()) {
      nextErrors.studentNumber = "Student number is required.";
    }
    if (!loginForm.password.trim()) {
      nextErrors.password = "Password is required.";
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;
    onLogin(event);
  };

  const updateField = (field) => (event) => {
    const value = event.target.value;
    setLoginForm({ ...loginForm, [field]: value });
    if (errors[field]) {
      setErrors((current) => ({ ...current, [field]: undefined }));
    }
  };

  return (
    <Section
      title="Sign In"
      subtitle="Select a role and enter your student number and password."
    >
      <Form className="grid" noValidate onSubmit={handleSubmit}>
        <Form.Group controlId="loginRole">
          <Form.Label>Role</Form.Label>
          <Form.Select
            value={loginForm.role}
            onChange={updateField("role")}
            aria-label="Select role"
          >
            <option value="student">Student</option>
            <option value="admin">Admin</option>
          </Form.Select>
        </Form.Group>

        <Form.Group controlId="loginStudentNumber">
          <Form.Label>Student Number</Form.Label>
          <Form.Control
            type="text"
            value={loginForm.studentNumber}
            onChange={updateField("studentNumber")}
            placeholder="S1000"
            isInvalid={Boolean(errors.studentNumber)}
            aria-describedby={
              errors.studentNumber ? "loginStudentNumberError" : undefined
            }
            required
          />
          <Form.Control.Feedback
            type="invalid"
            id="loginStudentNumberError"
          >
            {errors.studentNumber}
          </Form.Control.Feedback>
        </Form.Group>

        <Form.Group controlId="loginPassword">
          <Form.Label>Password</Form.Label>
          <Form.Control
            type="password"
            value={loginForm.password}
            onChange={updateField("password")}
            placeholder="password"
            isInvalid={Boolean(errors.password)}
            aria-describedby={errors.password ? "loginPasswordError" : undefined}
            required
          />
          <Form.Control.Feedback type="invalid" id="loginPasswordError">
            {errors.password}
          </Form.Control.Feedback>
        </Form.Group>

        {hasErrors ? (
          <div className="validation-summary" role="alert">
            Please correct the highlighted fields.
          </div>
        ) : null}
        <div className="actions">
          <Button
            className="primary-button"
            type="submit"
            disabled={loading}
          >
            Sign in
          </Button>
        </div>
      </Form>
    </Section>
  );
}
