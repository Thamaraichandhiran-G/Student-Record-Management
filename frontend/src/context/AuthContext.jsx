import { createContext, useContext, useState, useEffect } from 'react';
import { authAPI, studentAPI } from '../lib/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [currentUser, setCurrentUser] = useState(null);
    const [loading, setLoading] = useState(true);

    // Check for existing session on mount
    useEffect(() => {
        const fetchExistingUser = async () => {
            const token = localStorage.getItem('scholar_token');
            const storedUser = localStorage.getItem('scholar_user');

            if (token && storedUser) {
                try {
                    const parsedUser = JSON.parse(storedUser);
                    setCurrentUser(parsedUser);

                    const isAlumni = parsedUser.role === 'ALUMNI' || parsedUser.userType === 'ALUMNI';
                    const isStudent = parsedUser.role === 'STUDENT' || parsedUser.userType === 'STUDENT';

                    // Re-fetch profile details if missing or incomplete
                    if ((isStudent || isAlumni) && (!parsedUser.details || !parsedUser.details.rollNo)) {
                        let profileLoaded = false;
                        let updatedUserData = { ...parsedUser };

                        if (isAlumni) {
                            // Alumni collection check
                            try {
                                const profile = await alumniAPI.getMyProfile();
                                updatedUserData.details = { ...updatedUserData.details, ...profile, rollNo: profile.studentId, currentYear: 'ALUMNI', status: 'ALUMNI' };
                                profileLoaded = true;
                            } catch (e) {
                                // Not in alumni collection yet, try userId
                                if (parsedUser.id) {
                                    try {
                                        const profile = await alumniAPI.getProfileByUserId(parsedUser.id);
                                        updatedUserData.details = { ...updatedUserData.details, ...profile, rollNo: profile.studentId, currentYear: 'ALUMNI', status: 'ALUMNI' };
                                        profileLoaded = true;
                                    } catch (e2) { }
                                }
                            }

                            // Fallback to graduated DB
                            if (!profileLoaded && updatedUserData.details?.rollNo) {
                                try {
                                    const gradData = await studentAPI.getGraduatedStudent(updatedUserData.details.rollNo);
                                    updatedUserData.details = { ...updatedUserData.details, ...gradData, rollNo: gradData.studentId, currentYear: 'ALUMNI', status: 'ALUMNI' };
                                    profileLoaded = true;
                                } catch (e) { }
                            }
                        } else if (isStudent) {
                            // Student collection check
                            try {
                                const profile = await studentAPI.getMyProfile();
                                updatedUserData.details = { ...updatedUserData.details, ...profile, rollNo: profile.studentId };
                                profileLoaded = true;
                            } catch (e) {
                                if (parsedUser.id) {
                                    try {
                                        const profile = await studentAPI.getProfileByUserId(parsedUser.id);
                                        updatedUserData.details = { ...updatedUserData.details, ...profile, rollNo: profile.studentId };
                                        profileLoaded = true;
                                    } catch (e2) { }
                                }
                            }
                        }

                        if (profileLoaded) {
                            localStorage.setItem('scholar_user', JSON.stringify(updatedUserData));
                            setCurrentUser(updatedUserData);
                        }
                    }
                } catch (error) {
                    console.error('Error parsing/fetching stored user:', error);
                    localStorage.removeItem('scholar_token');
                    localStorage.removeItem('scholar_user');
                }
            }
            setLoading(false);
        };

        fetchExistingUser();
    }, []);

    const login = async (email, password) => {
        setLoading(true);
        try {
            const response = await authAPI.login(email, password);

            // Store token and user data
            localStorage.setItem('scholar_token', response.token);
            let userData = {
                id: response.userId,
                name: response.name,
                email: response.email,
                role: response.role,
                accountStatus: response.accountStatus,
                userType: response.userType,
                details: {
                    rollNo: response.rollNo,
                    department: response.department,
                    batch: response.batch
                }
            };

            // Fetch full profile based on user type
            const roleName = (response.role || '').toUpperCase();
            const userType = (response.userType || '').toUpperCase();

            const isAlumni = roleName === 'ALUMNI' || userType === 'ALUMNI';
            const isStudent = roleName === 'STUDENT' || userType === 'STUDENT';

            if (isAlumni) {
                // ALUMNI FLOW: Fetch from alumni_profiles collection
                let profileLoaded = false;

                // Step 1: Try /students/alumni/me (email-based lookup in alumni_profiles)
                try {
                    const profile = await alumniAPI.getMyProfile();
                    userData.details = {
                        ...userData.details,
                        ...profile,
                        rollNo: profile.studentId || userData.details.rollNo,
                        program: profile.programme,
                        department: profile.department || userData.details.department,
                        academicYear: 'ALUMNI',
                        batch: profile.batch || userData.details.batch,
                        semester: 'N/A',
                        dob: profile.dateOfBirth,
                        dateOfBirth: profile.dateOfBirth,
                        section: profile.section,
                        tutor: profile.tutor,
                        cgpa: profile.cgpa,
                        status: 'ALUMNI',
                        academicHistory: profile.academicHistory || []
                    };
                    profileLoaded = true;
                    console.log("Successfully loaded alumni profile from alumni_profiles collection.");
                } catch (err) {
                    console.warn("Could not fetch alumni profile via /alumni/me:", err.message);
                }

                // Step 2: Try by userId
                if (!profileLoaded && response.userId) {
                    try {
                        const profile = await alumniAPI.getProfileByUserId(response.userId);
                        userData.details = {
                            ...userData.details,
                            ...profile,
                            rollNo: profile.studentId || userData.details.rollNo,
                            program: profile.programme,
                            department: profile.department || userData.details.department,
                            academicYear: 'ALUMNI',
                            batch: profile.batch || userData.details.batch,
                            semester: 'N/A',
                            dob: profile.dateOfBirth,
                            dateOfBirth: profile.dateOfBirth,
                            section: profile.section,
                            tutor: profile.tutor,
                            cgpa: profile.cgpa,
                            status: 'ALUMNI',
                            academicHistory: profile.academicHistory || []
                        };
                        profileLoaded = true;
                        console.log("Successfully loaded alumni profile via userId.");
                    } catch (userIdErr) {
                        console.warn("Could not fetch alumni profile by userId:", userIdErr.message);
                    }
                }

                // Step 3: Fallback to graduated DB
                if (!profileLoaded && userData.details?.rollNo) {
                    try {
                        const gradData = await studentAPI.getGraduatedStudent(userData.details.rollNo);
                        userData.details = {
                            ...userData.details,
                            ...gradData,
                            rollNo: gradData.studentId || userData.details.rollNo,
                            program: gradData.programme,
                            department: gradData.department || userData.details.department,
                            academicYear: 'ALUMNI',
                            batch: gradData.personalDetails?.batch || userData.details.batch,
                            semester: 'N/A',
                            dob: gradData.dateOfBirth,
                            dateOfBirth: gradData.dateOfBirth,
                            section: gradData.section,
                            tutor: gradData.tutor,
                            cgpa: gradData.cgpa,
                            status: 'ALUMNI',
                            academicHistory: gradData.academicHistory || []
                        };
                        profileLoaded = true;
                        console.log("Successfully loaded fallback graduated data.");
                    } catch (fallbackErr) {
                        console.warn("Fallback graduated fetch also failed:", fallbackErr.message);
                    }
                }

                // Step 4: Minimal defaults
                if (!profileLoaded) {
                    userData.details.currentYear = 'ALUMNI';
                    userData.details.status = 'ALUMNI';
                    console.log("No alumni profile found, set minimal defaults.");
                }

            } else if (isStudent) {
                // STUDENT FLOW: Fetch from student_profiles collection
                try {
                    const profile = await studentAPI.getMyProfile();
                    userData.details = {
                        ...userData.details,
                        ...profile,
                        rollNo: profile.studentId || userData.details.rollNo,
                        program: profile.programme,
                        department: profile.department || userData.details.department,
                        academicYear: profile.currentYear,
                        batch: profile.batch || userData.details.batch,
                        semester: profile.semester,
                        dob: profile.dateOfBirth,
                        dateOfBirth: profile.dateOfBirth,
                        section: profile.section,
                        tutor: profile.tutor,
                        cgpa: profile.cgpa,
                        academicHistory: profile.academicHistory || []
                    };
                } catch (err) {
                    console.warn("Could not fetch student profile via /me:", err.message);
                    // Try by userId as fallback
                    if (response.userId) {
                        try {
                            const profile = await studentAPI.getProfileByUserId(response.userId);
                            userData.details = {
                                ...userData.details,
                                ...profile,
                                rollNo: profile.studentId || userData.details.rollNo,
                                program: profile.programme,
                                department: profile.department || userData.details.department,
                                academicYear: profile.currentYear,
                                batch: profile.batch || userData.details.batch,
                                semester: profile.semester,
                                dob: profile.dateOfBirth,
                                dateOfBirth: profile.dateOfBirth,
                                section: profile.section,
                                tutor: profile.tutor,
                                cgpa: profile.cgpa,
                                academicHistory: profile.academicHistory || []
                            };
                        } catch (userIdErr) {
                            console.warn("Could not fetch student profile by userId either:", userIdErr.message);
                        }
                    }
                }
            }

            localStorage.setItem('scholar_user', JSON.stringify(userData));
            setCurrentUser(userData);
            setLoading(false);

            return { success: true, user: userData };
        } catch (error) {
            setLoading(false);
            const errorMessage = error.response?.data?.message ||
                error.message ||
                'Login failed. Please check your credentials.';
            return { success: false, error: errorMessage };
        }
    };

    const updateUser = (updatedData, isTopLevel = false) => {
        setCurrentUser(prevUser => {
            const newUser = isTopLevel
                ? { ...prevUser, ...updatedData }
                : { ...prevUser, details: { ...prevUser.details, ...updatedData } };

            localStorage.setItem('scholar_user', JSON.stringify(newUser));
            return newUser;
        });
        return { success: true };
    };

    const logout = () => {
        setCurrentUser(null);
        localStorage.removeItem('scholar_token');
        localStorage.removeItem('scholar_user');
    };

    return (
        <AuthContext.Provider value={{ user: currentUser, login, logout, updateUser, loading }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
