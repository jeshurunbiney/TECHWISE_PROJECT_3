import React, { useState, useEffect, useCallback, useContext } from 'react';

// =========================================================================
//  1. MONGODB BACKEND SETUP & MAIN APP COMPONENT
// =========================================================================

// Context for managing application-wide state and navigation
const RouterContext = React.createContext({});

// Spinner component for loading states
const Spinner = () => (
  <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50">
    <div className="w-16 h-16 border-4 border-dashed rounded-full animate-spin border-[#5C8374]"></div>
  </div>
);


// Custom modal to replace alert() and confirm()
const CustomModal = ({ message, onClose }) => {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-[#2A2A2A] text-white rounded-lg shadow-lg p-6 max-w-sm w-full text-center">
        <p className="text-lg mb-4">{message}</p>
        <button
          onClick={onClose}
          className="w-full bg-[#5C8374] text-white py-2 rounded-md font-semibold hover:bg-[#4E6C5C] transition-colors"
        >
          Close
        </button>
      </div>
    </div>
  );
};

// --- NEW: Responsive Navbar Component ---
const Navbar = () => {
  const { setCurrentPath, handleLogout } = useContext(RouterContext);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const navigate = (path) => {
    setCurrentPath(path);
    setIsMenuOpen(false);
  };

  return (
    <nav className="bg-[#2A2A2A] text-white shadow-lg sticky top-0 z-40">
      <div className="max-w-6xl mx-auto px-4">
        <div className="flex justify-between">
          <div className="flex space-x-7">
            <div>
              {/* Website Logo */}
              <a href="#/dashboard" onClick={() => navigate('/dashboard')} className="flex items-center py-4 px-2">
                <span className="font-semibold text-[#5C8374] text-lg">FitTrack</span>
              </a>
            </div>
          </div>
          {/* Primary Navbar items */}
          <div className="hidden md:flex items-center space-x-3">
            <a href="#/dashboard" onClick={() => navigate('/dashboard')} className="py-4 px-2 text-gray-300 hover:text-white transition duration-300">Dashboard</a>
            <a href="#/profile" onClick={() => navigate('/profile')} className="py-4 px-2 text-gray-300 hover:text-white transition duration-300">Profile</a>
            <button onClick={handleLogout} className="py-2 px-4 bg-[#5C8374] text-white rounded font-semibold hover:bg-[#4E6C5C] transition-colors">Logout</button>
          </div>
          {/* Mobile menu button */}
          <div className="md:hidden flex items-center">
            <button className="outline-none mobile-menu-button" onClick={() => setIsMenuOpen(!isMenuOpen)}>
              <svg className="w-6 h-6 text-gray-400 hover:text-white" fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" stroke="currentColor">
                <path d={!isMenuOpen ? "M4 6h16M4 12h16M4 18h16" : "M6 18L18 6M6 6l12 12"}></path>
              </svg>
            </button>
          </div>
        </div>
      </div>
      {/* Mobile Menu */}
      <div className={`${isMenuOpen ? 'block' : 'hidden'} md:hidden`}>
        <a href="#/dashboard" onClick={() => navigate('/dashboard')} className="block py-4 px-4 text-sm hover:bg-[#5C8374] transition duration-300">Dashboard</a>
        <a href="#/profile" onClick={() => navigate('/profile')} className="block py-4 px-4 text-sm hover:bg-[#5C8374] transition duration-300">Profile</a>
        <button onClick={handleLogout} className="block w-full text-left py-4 px-4 text-sm hover:bg-[#5C8374] transition duration-300">Logout</button>
      </div>
    </nav>
  );
};


// Main App component that handles routing and state
const App = () => {
  const [currentPath, setCurrentPath] = useState(window.location.hash.slice(1) || '/');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMessage, setModalMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  // Application data state
  const [userData, setUserData] = useState(null); // User data from login
  const [fitnessData, setFitnessData] = useState(null);
  const [bmiResult, setBmiResult] = useState(null);
  const [fitnessPlan, setFitnessPlan] = useState('');

  // Function to show a custom modal
  const showModal = (message) => {
    setModalMessage(message);
    setIsModalOpen(true);
  };

  const handleHashChange = useCallback(() => {
    setCurrentPath(window.location.hash.slice(1) || '/');
  }, []);

  useEffect(() => {
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, [handleHashChange]);
  
  // Check for a saved token on app load
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      setUserData({ token });
      if (window.location.hash === '' || window.location.hash === '#/') {
        setCurrentPath('/dashboard');
      }
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    setUserData(null);
    setFitnessData(null);
    setBmiResult(null);
    setFitnessPlan('');
    setCurrentPath('/');
  };

  // --- Components ---
  const Home = () => (
    <div className="min-h-screen bg-[#1A1A1A] text-white flex flex-col items-center justify-center p-4">
      <div className="text-center">
        <h1 className="text-5xl font-bold mb-4">Welcome to FitTrack</h1>
        <p className="text-lg text-gray-400 mb-8">Your personal AI-powered fitness tracker and planner.</p>
        <div className="space-x-4">
          <a href="#/login" className="bg-[#5C8374] text-white py-2 px-6 rounded-md font-semibold hover:bg-[#4E6C5C] transition-colors">Login</a>
          <a href="#/register" className="border-2 border-[#5C8374] text-[#5C8374] py-2 px-6 rounded-md font-semibold hover:bg-[#5C8374] hover:text-white transition-colors">Register</a>
        </div>
      </div>
    </div>
  );

  const Login = () => {
    const { setCurrentPath } = useContext(RouterContext);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    const handleSubmit = async (e) => {
      e.preventDefault();
      
      setIsLoading(true);

      try {
        const response = await fetch('http://localhost:5001/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password }),
        });
        const data = await response.json();

        if (response.ok && data.token) {
          localStorage.setItem('token', data.token);
          setUserData({ email, token: data.token });
          setCurrentPath('/dashboard');
        } else {
          showModal(data.message || "Login failed. Please check your credentials.");
        }
      } catch (error) {
        console.error("Login error:", error);
        showModal("An error occurred during login. Please try again.");
      } finally {
        setIsLoading(false);
      }
    };

    return (
      <div className="min-h-screen bg-[#1A1A1A] text-white flex items-center justify-center p-4">
        <div className="bg-[#2A2A2A] rounded-xl shadow-lg p-8 max-w-sm w-full">
          <h2 className="text-2xl font-bold text-center mb-6">Login</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full p-3 rounded-md bg-[#1A1A1A] border border-gray-600 focus:outline-none focus:ring-2 focus:ring-[#5C8374]" required />
            <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full p-3 rounded-md bg-[#1A1A1A] border border-gray-600 focus:outline-none focus:ring-2 focus:ring-[#5C8374]" required />
            <button type="submit" className="w-full bg-[#5C8374] text-white py-3 rounded-md font-semibold hover:bg-[#4E6C5C] transition-colors">Login</button>
          </form>
          <p className="mt-4 text-center text-gray-400">
            <a href="#/forgot-password" className="text-sm text-[#5C8374] hover:underline">Forgot Password?</a>
          </p>
          <p className="mt-4 text-center text-gray-400">
            Don't have an account? <a href="#/register" className="text-[#5C8374] hover:underline">Register here</a>
          </p>
        </div>
      </div>
    );
  };
    const ForgotPassword = () => {
    const { setCurrentPath } = useContext(RouterContext);
    const [email, setEmail] = useState('');

    const handleSubmit = async (e) => {
      e.preventDefault();
      setIsLoading(true);

      try {
        const response = await fetch('http://localhost:5001/api/auth/forgot-password', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email }),
        });
        const data = await response.json();

        if (response.ok) {
          showModal("A password reset link has been sent to your email.");
          setCurrentPath('/login');
        } else {
          showModal(data.message || "Failed to send reset link.");
        }
      } catch (error) {
        console.error("Forgot password error:", error);
        showModal("An error occurred. Please try again.");
      } finally {
        setIsLoading(false);
      }
    };

    return (
      <div className="min-h-screen bg-[#1A1A1A] text-white flex items-center justify-center p-4">
        <div className="bg-[#2A2A2A] rounded-xl shadow-lg p-8 max-w-sm w-full">
          <h2 className="text-2xl font-bold text-center mb-6">Forgot Password</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <input type="email" placeholder="Enter your email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full p-3 rounded-md bg-[#1A1A1A] border border-gray-600 focus:outline-none focus:ring-2 focus:ring-[#5C8374]" required />
            <button type="submit" className="w-full bg-[#5C8374] text-white py-3 rounded-md font-semibold hover:bg-[#4E6C5C] transition-colors">Send Reset Link</button>
          </form>
           <p className="mt-4 text-center">
            <a href="#/login" className="text-[#5C8374] hover:underline">Back to Login</a>
          </p>
        </div>
      </div>
    );
  };

  const Register = () => {
    const { setCurrentPath } = useContext(RouterContext);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');

    const handleSubmit = async (e) => {
      e.preventDefault();
      if (password !== confirmPassword) {
        showModal("Passwords do not match.");
        return;
      }
      
      setIsLoading(true);
      try {
        const response = await fetch('http://localhost:5001/api/auth/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password }),
        });
        const data = await response.json();

        if (response.ok) {
          showModal(data.message || "Registration successful! You can now log in.");
          setCurrentPath('/login');
        } else {
          showModal(data.message || "Registration failed. Please try again.");
        }
      } catch (error) {
        console.error("Registration error:", error);
        showModal("An error occurred during registration. Please try again.");
      } finally {
        setIsLoading(false);
      }
    };

    return (
      <div className="min-h-screen bg-[#1A1A1A] text-white flex items-center justify-center p-4">
        <div className="bg-[#2A2A2A] rounded-xl shadow-lg p-8 max-w-sm w-full">
          <h2 className="text-2xl font-bold text-center mb-6">Register</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full p-3 rounded-md bg-[#1A1A1A] border border-gray-600 focus:outline-none focus:ring-2 focus:ring-[#5C8374]" required />
            <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full p-3 rounded-md bg-[#1A1A1A] border border-gray-600 focus:outline-none focus:ring-2 focus:ring-[#5C8374]" required />
            <input type="password" placeholder="Confirm Password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} className="w-full p-3 rounded-md bg-[#1A1A1A] border border-gray-600 focus:outline-none focus:ring-2 focus:ring-[#5C8374]" required />
            <button type="submit" className="w-full bg-[#5C8374] text-white py-3 rounded-md font-semibold hover:bg-[#4E6C5C] transition-colors">Register</button>
          </form>
          <p className="mt-4 text-center text-gray-400">
            Already have an account? <a href="#/login" className="text-[#5C8374] hover:underline">Login here</a>
          </p>
        </div>
      </div>
    );
  };

  const Dashboard = () => {
    const { setCurrentPath } = useContext(RouterContext);
    
    const fetchFitnessData = useCallback(async () => {
      const token = localStorage.getItem('token');
      if (!token) return;

      try {
        const response = await fetch('http://localhost:5001/api/fitness-data', {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
        });
        const data = await response.json();
        
        if (response.ok && data) {
          setFitnessData(data.fitnessData);
          setBmiResult(data.bmiResult);
          setFitnessPlan(data.fitnessPlan);
        } else if (response.status === 404) {
          setFitnessData(null);
          setBmiResult(null);
          setFitnessPlan('');
        }
      } catch (error) {
        console.error("Fetch fitness data error:", error);
      }
    }, []);

    useEffect(() => {
      fetchFitnessData();
    }, [fetchFitnessData]);

    return (
      <div className="bg-[#1A1A1A] text-white flex flex-col items-center p-6 min-h-screen">
        <div className="w-full max-w-4xl space-y-6">
          {fitnessPlan ? (
            <div className="bg-[#2A2A2A] rounded-xl shadow-lg p-6 space-y-4 mt-8">
              <h2 className="text-3xl font-bold border-b border-gray-600 pb-2">Your Fitness Plan</h2>
              <div className="prose prose-invert max-w-none text-gray-300" dangerouslySetInnerHTML={{ __html: fitnessPlan.replace(/\n/g, '<br />') }}></div>
            </div>
          ) : (
            <div className="bg-[#2A2A2A] rounded-xl shadow-lg p-10 flex flex-col items-center justify-center space-y-4 mt-8 text-center">
              <h2 className="text-2xl font-semibold">Welcome to your Dashboard!</h2>
              <p className="text-gray-400">You don't have a fitness plan yet. Let's create one.</p>
              <button onClick={() => setCurrentPath('/input')} className="bg-[#5C8374] text-white py-2 px-6 rounded-md font-semibold hover:bg-[#4E6C5C] transition-colors">
                Create My First Plan
              </button>
            </div>
          )}
        </div>
      </div>
    );
  };
  
    const Profile = () => {
    const { setCurrentPath } = useContext(RouterContext);
    const [unitSystem, setUnitSystem] = useState('metric');

    // Form state holds the values currently displayed in inputs
    const [formState, setFormState] = useState({
        heightCm: '', weightKg: '', heightFeet: '', heightInches: '', weightLbs: '',
        age: '', gender: '', workoutHabits: ''
    });

    // Effect to populate form when fitnessData is loaded or unit system changes
    useEffect(() => {
        if (!fitnessData) return;

        const { age, gender, workoutHabits } = fitnessData;
        let newFormState = { age, gender, workoutHabits };
        
        if (unitSystem === 'metric') {
            newFormState = { ...newFormState, heightCm: fitnessData.height, weightKg: fitnessData.weight };
        } else {
            const weightLbs = (fitnessData.weight * 2.20462).toFixed(1);
            const totalInches = fitnessData.height / 2.54;
            const feet = Math.floor(totalInches / 12);
            const inches = (totalInches % 12).toFixed(1);
            newFormState = { ...newFormState, heightFeet: feet, heightInches: inches, weightLbs };
        }
        setFormState(prev => ({...prev, ...newFormState}));
    }, [fitnessData, unitSystem]);


    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormState(prev => ({ ...prev, [name]: value }));
    };

    const handleUpdate = async (e) => {
        e.preventDefault();
        
        let finalHeightCm, finalWeightKg;
        const { age, gender, workoutHabits } = formState;

        if (unitSystem === 'imperial') {
            const feet = parseFloat(formState.heightFeet);
            const inches = parseFloat(formState.heightInches) || 0;
            const lbs = parseFloat(formState.weightLbs);
            finalHeightCm = (feet * 12 + inches) * 2.54;
            finalWeightKg = lbs / 2.20462;
        } else {
            finalHeightCm = parseFloat(formState.heightCm);
            finalWeightKg = parseFloat(formState.weightKg);
        }

        if (isNaN(finalHeightCm) || isNaN(finalWeightKg) || finalHeightCm <= 0 || finalWeightKg <= 0) {
            showModal("Please enter valid positive numbers for height and weight.");
            return;
        }

        setIsLoading(true);
        const token = localStorage.getItem('token');
        if (!token) {
            setIsLoading(false);
            return;
        }

        try {
            const heightInMeters = finalHeightCm / 100;
            const bmi = (finalWeightKg / (heightInMeters * heightInMeters)).toFixed(2);
            const planPrompt = `Generate a new customized 30-day fitness plan for a ${age}-year-old ${gender} who now weighs ${finalWeightKg.toFixed(1)} kg and is ${finalHeightCm.toFixed(1)} cm tall. Their updated workout habits are: ${workoutHabits}. Their new BMI is ${bmi}.`;

            const planResponse = await fetch('http://localhost:5001/api/generate-fitness-plan', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify({ prompt: planPrompt }),
            });
            const planResult = await planResponse.json();
            if (!planResponse.ok) throw new Error(planResult.message || "Failed to generate new plan.");

            const updatedData = {
                fitnessData: { height: finalHeightCm, weight: finalWeightKg, age, gender, workoutHabits },
                bmiResult: bmi,
                fitnessPlan: planResult.plan,
            };

            const updateResponse = await fetch('http://localhost:5001/api/fitness-data', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify(updatedData),
            });
            
            const result = await updateResponse.json();
            if (!updateResponse.ok) throw new Error(result.message || "Failed to update profile.");

            setFitnessData(result.fitnessData);
            setBmiResult(result.bmiResult);
            setFitnessPlan(result.fitnessPlan);
            showModal("Profile and plan updated successfully!");
            setCurrentPath('/dashboard');

        } catch (error) {
            showModal(error.toString());
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#1A1A1A] text-white flex items-center justify-center p-4">
            <div className="bg-[#2A2A2A] rounded-xl shadow-lg p-8 max-w-lg w-full">
                <h2 className="text-2xl font-bold text-center mb-6">Edit Profile & Plan</h2>
                 <div className="flex justify-center items-center mb-4 bg-[#1A1A1A] rounded-lg p-1">
                    <button onClick={() => setUnitSystem('metric')} className={`w-1/2 py-2 rounded-md transition-colors ${unitSystem === 'metric' ? 'bg-[#5C8374]' : ''}`}>Metric</button>
                    <button onClick={() => setUnitSystem('imperial')} className={`w-1/2 py-2 rounded-md transition-colors ${unitSystem === 'imperial' ? 'bg-[#5C8374]' : ''}`}>Imperial</button>
                </div>
                <form onSubmit={handleUpdate} className="space-y-4">
                    {unitSystem === 'metric' ? (
                        <>
                            <input type="number" name="heightCm" placeholder="Height (cm)" value={formState.heightCm || ''} onChange={handleChange} className="w-full p-3 rounded-md bg-[#1A1A1A] border border-gray-600" required />
                            <input type="number" name="weightKg" placeholder="Weight (kg)" value={formState.weightKg || ''} onChange={handleChange} className="w-full p-3 rounded-md bg-[#1A1A1A] border border-gray-600" required />
                        </>
                    ) : (
                        <div className="grid grid-cols-2 gap-2">
                             <input type="number" name="heightFeet" placeholder="Height (ft)" value={formState.heightFeet || ''} onChange={handleChange} className="p-3 rounded-md bg-[#1A1A1A] border border-gray-600" required />
                             <input type="number" name="heightInches" placeholder="(in)" value={formState.heightInches || ''} onChange={handleChange} className="p-3 rounded-md bg-[#1A1A1A] border border-gray-600" />
                             <input type="number" name="weightLbs" placeholder="Weight (lbs)" value={formState.weightLbs || ''} onChange={handleChange} className="col-span-2 p-3 rounded-md bg-[#1A1A1A] border border-gray-600" required />
                        </div>
                    )}
                    <input type="number" name="age" placeholder="Age" value={formState.age || ''} onChange={handleChange} className="w-full p-3 rounded-md bg-[#1A1A1A] border border-gray-600" required />
                    <select name="gender" value={formState.gender || ''} onChange={handleChange} className="w-full p-3 rounded-md bg-[#1A1A1A] border border-gray-600" required>
                        <option value="">Select Gender</option>
                        <option value="male">Male</option>
                        <option value="female">Female</option>
                    </select>
                    <textarea name="workoutHabits" placeholder="Workout Habits" value={formState.workoutHabits || ''} onChange={handleChange} rows="3" className="w-full p-3 rounded-md bg-[#1A1A1A] border border-gray-600"></textarea>
                    <button type="submit" className="w-full bg-[#5C8374] text-white py-3 rounded-md font-semibold hover:bg-[#4E6C5C]">Update and Regenerate Plan</button>
                </form>
            </div>
        </div>
    );
  };

  const FitnessInput = () => {
    const { setCurrentPath } = useContext(RouterContext);
    const [unitSystem, setUnitSystem] = useState('metric');
    
    // Metric states
    const [heightCm, setHeightCm] = useState('');
    const [weightKg, setWeightKg] = useState('');

    // Imperial states
    const [heightFeet, setHeightFeet] = useState('');
    const [heightInches, setHeightInches] = useState('');
    const [weightLbs, setWeightLbs] = useState('');

    // Shared states
    const [workoutHabits, setWorkoutHabits] = useState('');
    const [age, setAge] = useState('');
    const [gender, setGender] = useState('');

    const handleSubmit = async (e) => {
      e.preventDefault();
      
      let finalHeightCm, finalWeightKg;

      if (unitSystem === 'imperial') {
        const feet = parseFloat(heightFeet);
        const inches = parseFloat(heightInches) || 0;
        const lbs = parseFloat(weightLbs);

        if (isNaN(feet) || isNaN(lbs) || feet <= 0 || lbs <= 0) {
            showModal("Please enter valid positive numbers for feet and weight.");
            return;
        }
        // Convert to metric for backend
        finalHeightCm = (feet * 12 + inches) * 2.54;
        finalWeightKg = lbs / 2.20462;
      } else {
        const cm = parseFloat(heightCm);
        const kg = parseFloat(weightKg);

        if (isNaN(cm) || isNaN(kg) || cm <= 0 || kg <= 0) {
            showModal("Please enter valid positive numbers for height and weight.");
            return;
        }
        finalHeightCm = cm;
        finalWeightKg = kg;
      }

      const heightInMeters = finalHeightCm / 100;
      const bmi = (finalWeightKg / (heightInMeters * heightInMeters)).toFixed(2);
      
      setIsLoading(true);

      const token = localStorage.getItem('token');
      if (!token) {
        showModal("You must be logged in to save data.");
        setIsLoading(false);
        return;
      }

      const dataToSave = {
        fitnessData: { height: finalHeightCm, weight: finalWeightKg, workoutHabits, age, gender },
        bmiResult: bmi,
      };

      try {
        const planPrompt = `Generate a customized 30-day fitness plan for a ${age}-year-old ${gender} who weighs ${finalWeightKg.toFixed(2)} kg and is ${finalHeightCm.toFixed(2)} cm tall. Their current workout habits are: ${workoutHabits}. The BMI is ${bmi}. Provide a plan that includes daily activities, exercise types, and general dietary advice. Make it comprehensive and encouraging.`;

        const planResponse = await fetch('http://localhost:5001/api/generate-fitness-plan', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
          body: JSON.stringify({ prompt: planPrompt }),
        });
        const planResult = await planResponse.json();

        if (!planResponse.ok) throw new Error(planResult.message || "Failed to generate fitness plan.");

        const generatedPlan = planResult.plan;
        
        const updateResponse = await fetch('http://localhost:5001/api/fitness-data', {
          method: 'POST', // Use POST for initial creation
          headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
          body: JSON.stringify({ ...dataToSave, fitnessPlan: generatedPlan }),
        });
        const updatedData = await updateResponse.json();

        if (updateResponse.ok) {
          setFitnessData(updatedData.fitnessData);
          setBmiResult(updatedData.bmiResult);
          setFitnessPlan(updatedData.fitnessPlan);
          setCurrentPath('/dashboard');
        } else {
          throw new Error(updatedData.message || "Failed to save fitness plan.");
        }

      } catch (error) {
        console.error("Error handling fitness data:", error);
        showModal(error.message || "An unexpected error occurred.");
      } finally {
        setIsLoading(false);
      }
    };

    return (
      <div className="min-h-screen bg-[#1A1A1A] text-white flex items-center justify-center p-4">
        <div className="bg-[#2A2A2A] rounded-xl shadow-lg p-8 max-w-lg w-full">
          <h2 className="text-2xl font-bold text-center mb-6">Create Your Plan</h2>
          
          {/* Unit System Toggle */}
          <div className="flex justify-center items-center mb-4 bg-[#1A1A1A] rounded-lg p-1">
            <button onClick={() => setUnitSystem('metric')} className={`w-1/2 py-2 rounded-md transition-colors ${unitSystem === 'metric' ? 'bg-[#5C8374]' : ''}`}>Metric</button>
            <button onClick={() => setUnitSystem('imperial')} className={`w-1/2 py-2 rounded-md transition-colors ${unitSystem === 'imperial' ? 'bg-[#5C8374]' : ''}`}>Imperial</button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {unitSystem === 'metric' ? (
              <>
                <input type="number" placeholder="Height (cm)" value={heightCm} onChange={(e) => setHeightCm(e.target.value)} className="w-full p-3 rounded-md bg-[#1A1A1A] border border-gray-600 focus:outline-none focus:ring-2 focus:ring-[#5C8374]" required />
                <input type="number" placeholder="Weight (kg)" value={weightKg} onChange={(e) => setWeightKg(e.target.value)} className="w-full p-3 rounded-md bg-[#1A1A1A] border border-gray-600 focus:outline-none focus:ring-2 focus:ring-[#5C8374]" required />
              </>
            ) : (
                <div className="grid grid-cols-2 gap-2">
                    <input type="number" placeholder="Height (ft)" value={heightFeet} onChange={(e) => setHeightFeet(e.target.value)} className="p-3 rounded-md bg-[#1A1A1A] border border-gray-600" required />
                    <input type="number" placeholder="(in)" value={heightInches} onChange={(e) => setHeightInches(e.target.value)} className="p-3 rounded-md bg-[#1A1A1A] border border-gray-600" />
                    <input type="number" placeholder="Weight (lbs)" value={weightLbs} onChange={(e) => setWeightLbs(e.target.value)} className="col-span-2 p-3 rounded-md bg-[#1A1A1A] border border-gray-600" required />
                </div>
            )}
            <input type="number" placeholder="Age" value={age} onChange={(e) => setAge(e.target.value)} className="w-full p-3 rounded-md bg-[#1A1A1A] border border-gray-600 focus:outline-none focus:ring-2 focus:ring-[#5C8374]" required />
            <select value={gender} onChange={(e) => setGender(e.target.value)} className="w-full p-3 rounded-md bg-[#1A1A1A] border border-gray-600 focus:outline-none focus:ring-2 focus:ring-[#5C8374]" required>
              <option value="">Select Gender</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
            </select>
            <textarea placeholder="Describe your current workout habits..." value={workoutHabits} onChange={(e) => setWorkoutHabits(e.target.value)} rows="3" className="w-full p-3 rounded-md bg-[#1A1A1A] border border-gray-600 focus:outline-none focus:ring-2 focus:ring-[#5C8374]" required></textarea>
            <button type="submit" className="w-full bg-[#5C8374] text-white py-3 rounded-md font-semibold hover:bg-[#4E6C5C] transition-colors">Save & Get Plan</button>
          </form>
        </div>
      </div>
    );
  };


  const renderComponent = () => {
    // Use state `userData` for a reliable auth check
    const isAuthenticated = !!userData;
    
    switch (currentPath) {
      case '/':
        return isAuthenticated ? <Dashboard /> : <Home />;
      case '/login':
        return <Login />;
      case '/register':
        return <Register />;
       case '/forgot-password':
        return <ForgotPassword />;
       case '/profile':
        return isAuthenticated ? <Profile /> : <Home />;
      case '/dashboard':
        return isAuthenticated ? <Dashboard /> : <Home />;
      case '/input':
        return isAuthenticated ? <FitnessInput /> : <Home />;
      default:
        // Redirect to dashboard if logged in and path is unknown
        return isAuthenticated ? <Dashboard /> : <Home />;
    }
  };

  return (
    <RouterContext.Provider value={{ setCurrentPath, handleLogout }}>
      <div className="font-inter bg-[#1A1A1A]">
        {userData && <Navbar />}
        {renderComponent()}
        {isModalOpen && <CustomModal message={modalMessage} onClose={() => setIsModalOpen(false)} />}
        {isLoading && <Spinner />}
      </div>
    </RouterContext.Provider>
  );
};

export default App;