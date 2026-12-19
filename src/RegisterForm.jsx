
import { useState, useEffect } from 'react';

function RegisterForm() {

    const API_URL = 'http://localhost:5002/api';

    // Page state
    const [page, setPage] = useState('login');

    // Registration and login states
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [phone, setPhone] = useState('');
    const [password, setPassword] = useState('');

    // User state
    const [user, setUser] = useState(null);

    // Message states
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    // Employee states
    const [employees, setEmployees] = useState([]);

    const [employeeName, setEmployeeName] = useState('');
    const [employeeEmail, setEmployeeEmail] = useState('');
    const [employeePhone, setEmployeePhone] = useState('');

    // Edit employee ID
    const [editId, setEditId] = useState(null);


    // REGISTER
    const handleRegister = async (e) => {
        e.preventDefault();

        setLoading(true);
        setMessage('');
        setError('');

        try {

            const response = await fetch(
                `${API_URL}/register`,
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        name,
                        email,
                        phone,
                        password
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message);
            }

            setMessage(data.message);

            setName('');
            setEmail('');
            setPhone('');
            setPassword('');

            setPage('login');

        } catch (err) {

            setError(err.message || 'Registration failed');

        } finally {

            setLoading(false);

        }
    };


    // LOGIN
    const handleLogin = async (e) => {
        e.preventDefault();

        setLoading(true);
        setMessage('');
        setError('');

        try {

            const response = await fetch(
                `${API_URL}/login`,
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        email,
                        password
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message);
            }

            // Store JWT token
            localStorage.setItem('token', data.token);

            // Store logged-in user
            setUser(data.user);

            setMessage(data.message);

            setEmail('');
            setPassword('');

            // Navigate to dashboard
            setPage('dashboard');

        } catch (err) {

            setError(err.message || 'Login failed');

        } finally {

            setLoading(false);

        }
    };


    // GET EMPLOYEES
    const fetchEmployees = async () => {

        try {

            const token = localStorage.getItem('token');

            const response = await fetch(
                `${API_URL}/employees`,
                {
                    method: 'GET',
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message);
            }

            setEmployees(data);

        } catch (err) {

            setError(err.message || 'Failed to fetch employees');

        }
    };


    // Automatically fetch employees when dashboard opens
    useEffect(() => {

        if (page === 'dashboard') {
            fetchEmployees();
        }

    }, [page]);


    // ADD EMPLOYEE
    const handleAddEmployee = async (e) => {

        e.preventDefault();

        setLoading(true);
        setMessage('');
        setError('');

        try {

            const token = localStorage.getItem('token');

            const response = await fetch(
                `${API_URL}/employees`,
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        name: employeeName,
                        email: employeeEmail,
                        phone: employeePhone
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message);
            }

            setMessage(data.message);

            // Clear form
            setEmployeeName('');
            setEmployeeEmail('');
            setEmployeePhone('');

            // Refresh employee list
            await fetchEmployees();

        } catch (err) {

            setError(err.message || 'Failed to add employee');

        } finally {

            setLoading(false);

        }
    };


    // SELECT EMPLOYEE FOR EDITING
    const handleEdit = (employee) => {

        setEditId(employee._id);

        setEmployeeName(employee.name);
        setEmployeeEmail(employee.email);
        setEmployeePhone(employee.phone);

        setMessage('');
        setError('');

    };


    // UPDATE EMPLOYEE
    const handleUpdateEmployee = async (e) => {

        e.preventDefault();

        setLoading(true);
        setMessage('');
        setError('');

        try {

            const token = localStorage.getItem('token');

            const response = await fetch(
                `${API_URL}/employees/${editId}`,
                {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        name: employeeName,
                        email: employeeEmail,
                        phone: employeePhone
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message);
            }

            setMessage(data.message);

            // Clear edit state
            setEditId(null);

            setEmployeeName('');
            setEmployeeEmail('');
            setEmployeePhone('');

            // Refresh list
            await fetchEmployees();

        } catch (err) {

            setError(err.message || 'Failed to update employee');

        } finally {

            setLoading(false);

        }
    };


    // CANCEL EDIT
    const handleCancelEdit = () => {

        setEditId(null);

        setEmployeeName('');
        setEmployeeEmail('');
        setEmployeePhone('');

        setMessage('');
        setError('');

    };


    // DELETE EMPLOYEE
    const handleDelete = async (id) => {

        const confirmDelete = window.confirm(
            'Are you sure you want to delete this employee?'
        );

        if (!confirmDelete) {
            return;
        }

        setLoading(true);
        setMessage('');
        setError('');

        try {

            const token = localStorage.getItem('token');

            const response = await fetch(
                `${API_URL}/employees/${id}`,
                {
                    method: 'DELETE',
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message);
            }

            setMessage(data.message);

            // Refresh employee list
            await fetchEmployees();

        } catch (err) {

            setError(err.message || 'Failed to delete employee');

        } finally {

            setLoading(false);

        }
    };


    // LOGOUT
    const handleLogout = () => {

        localStorage.removeItem('token');

        setUser(null);

        setEmployees([]);

        setEditId(null);

        setEmployeeName('');
        setEmployeeEmail('');
        setEmployeePhone('');

        setMessage('Logged out successfully');
        setError('');

        setPage('login');
    };


    // JSX
    return (

        <div>

            {/* REGISTER PAGE */}

            {page === 'register' && (

                <>

                    <h2> Employee Details Register</h2>

                    <form onSubmit={handleRegister}>

                        <input
                            type="text"
                            placeholder="Name"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            required
                        />

                        <br /><br />

                        <input
                            type="email"
                            placeholder="Email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />

                        <br /><br />

                        <input
                            type="text"
                            placeholder="Phone"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            required
                        />

                        <br /><br />

                        <input
                            type="password"
                            placeholder="Password (minimum 8 characters)"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            minLength={8}
                            required
                        />

                        <br /><br />

                        <button type="submit" disabled={loading}>
                            {loading ? 'Registering...' : 'Register'}
                        </button>

                    </form>

                    <p>
                        Already have an account?{' '}

                        <button
                            type="button"
                            onClick={() => {
                                setPage('login');
                                setMessage('');
                                setError('');
                            }}
                        >
                            Login
                        </button>
                    </p>

                </>

            )}


            {/* LOGIN PAGE */}

            {page === 'login' && (

                <>

                    <h2>Login</h2>

                    <form onSubmit={handleLogin}>

                        <input
                            type="email"
                            placeholder="Email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />

                        <br /><br />

                        <input
                            type="password"
                            placeholder="Password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />

                        <br /><br />

                        <button type="submit" disabled={loading}>
                            {loading ? 'Logging in...' : 'Login'}
                        </button>

                    </form>

                    <p>
                        Don't have an account?{' '}

                        <button
                            type="button"
                            onClick={() => {
                                setPage('register');
                                setMessage('');
                                setError('');
                            }}
                        >
                            Register
                        </button>
                    </p>

                </>

            )}


            {/* DASHBOARD PAGE */}

            {page === 'dashboard' && user && (

                <>

                    <h2>Welcome, {user.name}! to the Employee Dashboard</h2>

                    <p>Email: {user.email}</p>

                    <hr />

                    <h3>Employee Details Management</h3>


                    {/* EMPLOYEE FORM */}

                    <h3>
                        {editId ? 'Edit Employee' : 'Add Employee'}
                    </h3>

                    <form
                        onSubmit={
                            editId
                                ? handleUpdateEmployee
                                : handleAddEmployee
                        }
                    >

                        <input
                            type="text"
                            placeholder="Employee Name"
                            value={employeeName}
                            onChange={(e) =>
                                setEmployeeName(e.target.value)
                            }
                            required
                        />

                        <br /><br />

                        <input
                            type="email"
                            placeholder="Employee Email"
                            value={employeeEmail}
                            onChange={(e) =>
                                setEmployeeEmail(e.target.value)
                            }
                            required
                        />

                        <br /><br />

                        <input
                            type="text"
                            placeholder="Employee Phone"
                            value={employeePhone}
                            onChange={(e) =>
                                setEmployeePhone(e.target.value)
                            }
                            required
                        />

                        <br /><br />

                        <button type="submit" disabled={loading}>

                            {loading
                                ? 'Please wait...'
                                : editId
                                    ? 'Update Employee'
                                    : 'Add Employee'
                            }

                        </button>


                        {editId && (

                            <button
                                type="button"
                                onClick={handleCancelEdit}
                            >
                                Cancel
                            </button>

                        )}

                    </form>


                    <hr />


                    {/* EMPLOYEE LIST */}

                    <h3>Employee List</h3>

                    <p>
                        Total Employees: {employees.length}
                    </p>

                    <table border="1" cellPadding="10">

                        <thead>

                            <tr>
                                <th>Name</th>
                                <th>Email</th>
                                <th>Phone</th>
                                <th>Actions</th>
                            </tr>

                        </thead>

                        <tbody>

                            {employees.map((employee) => (

                                <tr key={employee._id}>

                                    <td>{employee.name}</td>

                                    <td>{employee.email}</td>

                                    <td>{employee.phone}</td>

                                    <td>

                                        <button
                                            type="button"
                                            onClick={() =>
                                                handleEdit(employee)
                                            }
                                        >
                                            Edit
                                        </button>

                                        {' '}

                                        <button
                                            type="button"
                                            onClick={() =>
                                                handleDelete(employee._id)
                                            }
                                            disabled={loading}
                                        >
                                            Delete
                                        </button>

                                    </td>

                                </tr>

                            ))}


                            {employees.length === 0 && (

                                <tr>

                                    <td colSpan="4">
                                        No employees found
                                    </td>

                                </tr>

                            )}

                        </tbody>

                    </table>


                    <br />

                    <button
                        type="button"
                        onClick={handleLogout}
                    >
                        Logout
                    </button>

                </>

            )}


            {/* SUCCESS MESSAGE */}

            {message && (

                <p style={{ color: 'green' }}>
                    {message}
                </p>

            )}


            {/* ERROR MESSAGE */}

            {error && (

                <p style={{ color: 'red' }}>
                    {error}
                </p>

            )}

        </div>

    );
}

export default RegisterForm;
