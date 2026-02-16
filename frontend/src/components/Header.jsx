export default function Header({ user, roleLabel, onLogout, loading }) {
  return (
    <header className="hero">
      <div>
        <p className="eyebrow">COMP308 - LAB1 - FAROUK OLADEGA - 301272363</p>
        <h1>Student Course System</h1>
        <p className="subtext">
          Manage courses, enrollments, and student records in one friendly
          dashboard.
        </p>
      </div>
      {user ? (
        <div className="user-card">
          <div>
            <span className="badge">{roleLabel}</span>
            <h3>
              {user.firstName} {user.lastName}
            </h3>
            <p>{user.studentNumber}</p>
          </div>
          <button
            className="primary-button"
            type="button"
            onClick={onLogout}
            disabled={loading}
          >
            Sign out
          </button>
        </div>
      ) : null}
    </header>
  );
}
