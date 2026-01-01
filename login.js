// Wait for everything to be ready
(function() {
    function init() {
        // Check if Supabase is loaded
        if (typeof supabase === 'undefined') {
            console.error('Supabase library not loaded yet, retrying...');
            setTimeout(init, 100);
            return;
        }

        // Supabase configuration (using the same as main app)
        const supabaseurl = "https://ryljoorubjzrajfcmeji.supabase.co";
        const supabaseKey = "sb_publishable_m4-UytOT0Yw_XvXWNA9vcQ_oeph007Y";
        const supabaseClient = supabase.createClient(supabaseurl, supabaseKey);

        // Check if user is already logged in
        async function checkSession() {
            try {
                const { data: { session } } = await supabaseClient.auth.getSession();
                if (session) {
                    window.location.href = 'index.html';
                }
            } catch (error) {
                console.error('Session check error:', error);
            }
        }

        // Initialize session check
        checkSession();

        // Login form handling
        const loginForm = document.getElementById('loginForm');
        const signupForm = document.getElementById('signupForm');
        const loginBtn = document.getElementById('loginBtn');
        const signupBtn = document.getElementById('signupBtn');
        const loginBtnText = document.getElementById('loginBtnText');
        const loginBtnLoader = document.getElementById('loginBtnLoader');
        const signupBtnText = document.getElementById('signupBtnText');
        const signupBtnLoader = document.getElementById('signupBtnLoader');
        const errorMessage = document.getElementById('errorMessage');
        const signupErrorMessage = document.getElementById('signupErrorMessage');
        const successMessage = document.getElementById('successMessage');
        const loginSuccessMessage = document.getElementById('loginSuccessMessage');

        // Check if all elements exist
        if (!loginForm || !signupForm || !loginBtn || !signupBtn) {
            console.error('Required form elements not found!');
            return;
        }

        // Forgot password handling
        const forgotPasswordLink = document.getElementById('forgotPasswordLink');
        if (forgotPasswordLink) {
            forgotPasswordLink.addEventListener('click', async (e) => {
                e.preventDefault();
                const email = document.getElementById('email').value.trim();
                
                if (!email) {
                    if (errorMessage) errorMessage.textContent = 'Please enter your email address first';
                    return;
                }
                
                try {
                    const { error } = await supabaseClient.auth.resetPasswordForEmail(email, {
                        redirectTo: window.location.origin + '/login.html'
                    });
                    
                    if (error) {
                        if (errorMessage) errorMessage.textContent = error.message || 'Error sending password reset email';
                        if (loginSuccessMessage) loginSuccessMessage.style.display = 'none';
                        return;
                    }
                    
                    if (errorMessage) errorMessage.textContent = '';
                    if (loginSuccessMessage) {
                        loginSuccessMessage.textContent = 'Password reset email sent! Please check your inbox.';
                        loginSuccessMessage.style.display = 'block';
                        setTimeout(() => {
                            loginSuccessMessage.textContent = '';
                            loginSuccessMessage.style.display = 'none';
                        }, 5000);
                    }
                } catch (err) {
                    if (errorMessage) errorMessage.textContent = 'An error occurred. Please try again.';
                }
            });
        }

        // Toggle between login and signup
        const signupLink = document.getElementById('signupLink');
        const loginLink = document.getElementById('loginLink');
        
        if (signupLink) {
            signupLink.addEventListener('click', (e) => {
                e.preventDefault();
                document.querySelector('.login-card').style.display = 'none';
                document.getElementById('signupCard').style.display = 'block';
                clearMessages();
            });
        }

        if (loginLink) {
            loginLink.addEventListener('click', (e) => {
                e.preventDefault();
                document.getElementById('signupCard').style.display = 'none';
                document.querySelector('.login-card').style.display = 'block';
                clearMessages();
            });
        }

        function clearMessages() {
            if (errorMessage) errorMessage.textContent = '';
            if (signupErrorMessage) signupErrorMessage.textContent = '';
            if (successMessage) successMessage.textContent = '';
            if (loginSuccessMessage) {
                loginSuccessMessage.textContent = '';
                loginSuccessMessage.style.display = 'none';
            }
        }

        function setLoading(button, text, loader, isLoading) {
            if (isLoading) {
                button.disabled = true;
                text.style.display = 'none';
                loader.style.display = 'inline-block';
            } else {
                button.disabled = false;
                text.style.display = 'inline';
                loader.style.display = 'none';
            }
        }

        // Handle login
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            clearMessages();

            const email = document.getElementById('email').value.trim();
            const password = document.getElementById('password').value;

            setLoading(loginBtn, loginBtnText, loginBtnLoader, true);

            try {
                const { data, error } = await supabaseClient.auth.signInWithPassword({
                    email: email,
                    password: password
                });

                if (error) {
                    if (errorMessage) errorMessage.textContent = error.message || 'Invalid email or password';
                    setLoading(loginBtn, loginBtnText, loginBtnLoader, false);
                    return;
                }

                if (data.session) {
                    // Login successful, redirect to main page
                    window.location.href = 'index.html';
                }
            } catch (err) {
                if (errorMessage) errorMessage.textContent = 'An error occurred. Please try again.';
                setLoading(loginBtn, loginBtnText, loginBtnLoader, false);
            }
        });

        // Handle signup
        signupForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            clearMessages();

            const email = document.getElementById('signupEmail').value.trim();
            const password = document.getElementById('signupPassword').value;

            if (password.length < 6) {
                if (signupErrorMessage) signupErrorMessage.textContent = 'Password must be at least 6 characters long';
                return;
            }

            setLoading(signupBtn, signupBtnText, signupBtnLoader, true);

            try {
                const { data, error } = await supabaseClient.auth.signUp({
                    email: email,
                    password: password
                });

                if (error) {
                    if (signupErrorMessage) signupErrorMessage.textContent = error.message || 'Error creating account';
                    setLoading(signupBtn, signupBtnText, signupBtnLoader, false);
                    return;
                }

                if (data.user) {
                    if (successMessage) successMessage.textContent = 'Account created successfully! Please check your email to confirm your account. After confirmation, you can sign in.';
                    setLoading(signupBtn, signupBtnText, signupBtnLoader, false);
                    
                    // Switch to login form after 5 seconds
                    setTimeout(() => {
                        document.getElementById('signupCard').style.display = 'none';
                        document.querySelector('.login-card').style.display = 'block';
                        document.getElementById('email').value = email;
                        clearMessages();
                    }, 5000);
                }
            } catch (err) {
                if (signupErrorMessage) signupErrorMessage.textContent = 'An error occurred. Please try again.';
                setLoading(signupBtn, signupBtnText, signupBtnLoader, false);
            }
        });
    } // End of init function
    
    // Start initialization when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        // DOM is already ready
        init();
    }
})(); // End of IIFE
