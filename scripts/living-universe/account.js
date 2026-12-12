(() => {
    const trigger = document.querySelector("#universe-account");
    if (!trigger) return;

    const SUPABASE_URL = "https://fxktfpiatvjvhixquze.supabase.co";
    const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_HabXxeRf2lfCssk2UjF9ig_WuDwGM6H";
    const SUPABASE_AUTH_ENABLED = false;
    const STORAGE_CHOICE = "chudogen.auth.remember";
    const copy = {
        title: ["Your Account", "Личный кабинет"],
        ready: ["Sign in or create an account to continue.", "Войдите или создайте аккаунт, чтобы продолжить."],
        paused: ["Account access is temporarily unavailable. Sign-in, registration, and password reset are disabled for this release.", "Доступ к аккаунту временно недоступен. Вход, регистрация и сброс пароля отключены для этой публикации."],
        loading: ["Connecting securely…", "Безопасное подключение…"],
        sdkError: ["Secure sign-in could not load. Check your connection and try again.", "Не удалось загрузить безопасный вход. Проверьте соединение и попробуйте ещё раз."],
        signIn: ["Sign In", "Войти"], register: ["Create Account", "Создать аккаунт"],
        email: ["Email", "Электронная почта"], password: ["Password", "Пароль"],
        show: ["Show Password", "Показать пароль"], hide: ["Hide Password", "Скрыть пароль"],
        remember: ["Remember me", "Запомнить меня"], forgot: ["Forgot password?", "Забыли пароль?"],
        google: ["Continue with Google · Coming soon", "Войти через Google · Скоро"],
        facebook: ["Continue with Facebook · Coming soon", "Войти через Facebook · Скоро"],
        username: ["Username", "Имя пользователя"], confirm: ["Confirm password", "Подтвердите пароль"],
        terms: ["I agree to the Terms of Use and Privacy Policy.", "Я принимаю условия использования и политику конфиденциальности."],
        reset: ["Send reset link", "Отправить ссылку"], recoveryTitle: ["Set a new password", "Задайте новый пароль"],
        updatePassword: ["Update Password", "Обновить пароль"], back: ["Back to Sign In", "Вернуться ко входу"],
        favoriteShorts: ["Favorite Shorts", "Избранные Shorts"], signOut: ["Sign Out", "Выйти"],
        profileNote: ["Signed in with Supabase Auth", "Вход выполнен через Supabase Auth"],
        close: ["Close account window", "Закрыть окно аккаунта"],
        needEmail: ["Enter your email address first.", "Сначала введите адрес электронной почты."],
        needUsername: ["Enter a username.", "Введите имя пользователя."],
        shortPassword: ["Use a password with at least 12 characters.", "Пароль должен содержать не менее 12 символов."],
        passwordMismatch: ["The passwords do not match.", "Пароли не совпадают."],
        acceptTerms: ["Please accept the Terms of Use and Privacy Policy.", "Примите условия использования и политику конфиденциальности."],
        signupSent: ["Check your email for a confirmation link. Your account will be available after confirmation.", "Проверьте почту и перейдите по ссылке подтверждения. Аккаунт станет доступен после подтверждения."],
        signupDone: ["Your account is ready.", "Аккаунт создан."],
        resetSent: ["If an account uses that address, a password reset link will arrive shortly.", "Если аккаунт зарегистрирован на этот адрес, скоро придёт ссылка для сброса пароля."],
        passwordUpdated: ["Your password has been updated. Sign in with the new password.", "Пароль обновлён. Войдите с новым паролем."],
        signedOut: ["You have signed out.", "Вы вышли из аккаунта."],
        errorGeneric: ["That didn't work. Please check your details and try again.", "Не удалось выполнить действие. Проверьте данные и попробуйте ещё раз."],
        errorCredentials: ["Email or password is incorrect.", "Неверная почта или пароль."],
        errorUnconfirmed: ["Confirm your email using the link we sent, then sign in.", "Подтвердите почту по ссылке из письма, затем войдите."],
        errorRateLimit: ["Too many attempts. Please wait a while and try again.", "Слишком много попыток. Подождите и попробуйте ещё раз."],
        errorNetwork: ["Could not reach Supabase Auth. Check your connection and try again.", "Не удалось связаться с Supabase Auth. Проверьте соединение и попробуйте ещё раз."],
    };

    const dialog = document.createElement("dialog");
    dialog.id = "account-dialog";
    dialog.className = "account-dialog";
    dialog.setAttribute("aria-labelledby", "account-title");
    dialog.setAttribute("aria-describedby", "account-status");
    dialog.innerHTML = `
        <header class="account-dialog__header">
            <h2 id="account-title" data-account-text="title"></h2>
            <button type="button" class="account-close" data-account-close autofocus>×</button>
        </header>
        <p id="account-status" class="account-status" role="status" aria-live="polite" data-account-text="ready"></p>
        <div class="account-auth">
            <div class="account-tabs" role="tablist" aria-labelledby="account-title">
                <button id="account-sign-in-tab" type="button" role="tab" aria-controls="account-sign-in" aria-selected="true" data-account-text="signIn"></button>
                <button id="account-register-tab" type="button" role="tab" aria-controls="account-register" aria-selected="false" tabindex="-1" data-account-text="register"></button>
            </div>
            <form class="account-form" id="account-sign-in" role="tabpanel" aria-labelledby="account-sign-in-tab" autocomplete="on">
                <label><span data-account-text="email"></span><input type="email" name="email" autocomplete="email" spellcheck="false" required></label>
                <label for="account-password" data-account-text="password"></label>
                <div class="account-password">
                    <input type="password" id="account-password" name="password" autocomplete="current-password" required>
                    <button type="button" data-account-password aria-controls="account-password" aria-pressed="false" data-account-text="show"></button>
                </div>
                <div class="account-options">
                    <label class="account-check"><input type="checkbox" name="remember"><span data-account-text="remember"></span></label>
                    <button type="button" data-account-forgot data-account-text="forgot"></button>
                </div>
                <button class="account-primary" type="submit" data-account-text="signIn"></button>
                <div class="account-providers">
                    <button type="button" disabled data-account-text="google"></button>
                    <button type="button" disabled data-account-text="facebook"></button>
                </div>
            </form>
            <form class="account-form" id="account-register" role="tabpanel" aria-labelledby="account-register-tab" autocomplete="on" hidden>
                <label><span data-account-text="username"></span><input type="text" name="username" autocomplete="nickname" maxlength="40" required></label>
                <label><span data-account-text="email"></span><input type="email" name="email" autocomplete="email" spellcheck="false" required></label>
                <label><span data-account-text="password"></span><input type="password" name="password" autocomplete="new-password" minlength="12" required></label>
                <label><span data-account-text="confirm"></span><input type="password" name="confirmPassword" autocomplete="new-password" minlength="12" required></label>
                <label class="account-check"><input type="checkbox" name="terms" required><span data-account-text="terms"></span></label>
                <button class="account-primary" type="submit" data-account-text="register"></button>
            </form>
            <form class="account-form" id="account-reset-request" autocomplete="on" hidden>
                <label><span data-account-text="email"></span><input type="email" name="email" autocomplete="email" required></label>
                <button class="account-primary" type="submit" data-account-text="reset"></button>
                <button class="account-view-profile" type="button" data-account-back data-account-text="back"></button>
            </form>
            <form class="account-form" id="account-password-recovery" autocomplete="on" hidden>
                <h3 data-account-text="recoveryTitle"></h3>
                <label><span data-account-text="password"></span><input type="password" name="password" autocomplete="new-password" minlength="12" required></label>
                <label><span data-account-text="confirm"></span><input type="password" name="confirmPassword" autocomplete="new-password" minlength="12" required></label>
                <button class="account-primary" type="submit" data-account-text="updatePassword"></button>
            </form>
        </div>
        <section class="account-profile" aria-labelledby="account-profile-title" hidden>
            <div class="account-profile__identity">
                <svg class="universe-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="3.5"/><path d="M5 21v-2a7 7 0 0 1 14 0v2"/></svg>
                <div><h3 id="account-profile-title" tabindex="-1" data-account-value="username"></h3><p data-account-text="profileNote"></p></div>
            </div>
            <dl class="account-profile__data"><div><dt data-account-text="email"></dt><dd data-account-value="email"></dd></div></dl>
            <div class="account-profile__actions">
                <a href="support.html" data-account-text="favoriteShorts"></a>
                <button type="button" data-account-signout data-account-text="signOut"></button>
            </div>
        </section>`;
    document.body.append(dialog);

    const close = dialog.querySelector("[data-account-close]");
    const status = dialog.querySelector("#account-status");
    const auth = dialog.querySelector(".account-auth");
    const profile = dialog.querySelector(".account-profile");
    const tabs = [...dialog.querySelectorAll('[role="tab"]')];
    const signInForm = dialog.querySelector("#account-sign-in");
    const registerForm = dialog.querySelector("#account-register");
    const resetRequestForm = dialog.querySelector("#account-reset-request");
    const recoveryForm = dialog.querySelector("#account-password-recovery");
    const forms = [signInForm, registerForm, resetRequestForm, recoveryForm];
    let language = document.documentElement.lang === "ru" ? 1 : 0;
    let client = null;
    let clientPromise = null;
    let currentUser = null;
    let recoveryMode = false;
    let busy = false;
    const fallbackStorage = new Map();

    let statusKey = "ready";
    function translate() {
        language = document.documentElement.lang === "ru" ? 1 : 0;
        const i18n = window.ChudogenI18n;
        for (const node of dialog.querySelectorAll("[data-account-text]")) {
            const source = copy[node.dataset.accountText]?.[0] || "";
            node.textContent = i18n?.translate(source) || copy[node.dataset.accountText]?.[language] || source;
        }
        close.setAttribute("aria-label", i18n?.translate(copy.close[0]) || copy.close[language]);
        if (statusKey) status.textContent = i18n?.translate(copy[statusKey][0]) || copy[statusKey][language];
    }
    function message(key) { return window.ChudogenI18n?.translate(copy[key][0]) || copy[key][language]; }
    function setStatus(text, kind = "info") {
        status.textContent = text;
        status.dataset.state = kind;
        statusKey = Object.keys(copy).find(key => message(key) === text) || null;
    }
    function showForm(form, focus = true) {
        auth.hidden = false;
        profile.hidden = true;
        forms.forEach(item => { item.hidden = item !== form; });
        tabs.forEach((tab, index) => {
            const selected = form === signInForm ? index === 0 : form === registerForm ? index === 1 : index === 0;
            tab.setAttribute("aria-selected", String(selected));
            tab.tabIndex = selected ? 0 : -1;
        });
        if (focus) form.querySelector("input")?.focus();
    }
    function showProfile() {
        if (!currentUser) return showForm(signInForm, false);
        auth.hidden = true;
        profile.hidden = false;
        const username = currentUser.user_metadata?.username || currentUser.user_metadata?.name || currentUser.email || "";
        dialog.querySelector('[data-account-value="username"]').textContent = username;
        dialog.querySelector('[data-account-value="email"]').textContent = currentUser.email || "";
        dialog.querySelector("#account-profile-title").focus();
    }
    function getStorage(name) {
        try { return window[name]; } catch { return null; }
    }
    function makeSessionStorage() {
        return {
            getItem(key) {
                const persistent = getStorage("localStorage");
                const temporary = getStorage("sessionStorage");
                const remember = persistent?.getItem(STORAGE_CHOICE) === "true";
                const first = remember ? persistent : temporary;
                const second = remember ? temporary : persistent;
                const value = first?.getItem(key) ?? second?.getItem(key) ?? fallbackStorage.get(key) ?? null;
                return value;
            },
            setItem(key, value) {
                const persistent = getStorage("localStorage");
                const temporary = getStorage("sessionStorage");
                const remember = persistent?.getItem(STORAGE_CHOICE) === "true";
                const selected = remember ? persistent : temporary;
                const other = remember ? temporary : persistent;
                try { selected?.setItem(key, value); } catch { fallbackStorage.set(key, value); }
                try { other?.removeItem(key); } catch { /* storage may be unavailable */ }
            },
            removeItem(key) {
                for (const name of ["localStorage", "sessionStorage"]) {
                    try { getStorage(name)?.removeItem(key); } catch { /* storage may be unavailable */ }
                }
                fallbackStorage.delete(key);
            },
        };
    }
    function loadSdk() {
        if (window.supabase?.createClient) return Promise.resolve(window.supabase);
        if (clientPromise) return clientPromise;
        clientPromise = new Promise((resolve, reject) => {
            const script = document.createElement("script");
            script.src = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2";
            script.async = true;
            script.onload = () => window.supabase?.createClient ? resolve(window.supabase) : reject(new Error("SDK unavailable"));
            script.onerror = () => reject(new Error("SDK failed to load"));
            document.head.append(script);
        });
        return clientPromise;
    }
    function appRedirectUrl() {
        const url = new URL("index.html", window.location.href);
        url.search = "";
        url.hash = "";
        return url.href;
    }
    async function getClient() {
        if (client) return client;
        const sdk = await loadSdk();
        client = sdk.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
            auth: {
                storage: makeSessionStorage(),
                persistSession: true,
                autoRefreshToken: true,
                detectSessionInUrl: true,
                flowType: "implicit",
            },
        });
        client.auth.onAuthStateChange((event, session) => {
            currentUser = session?.user || null;
            if (event === "PASSWORD_RECOVERY") {
                recoveryMode = true;
                setStatus(message("recoveryTitle"));
                if (!dialog.open) dialog.showModal();
                showForm(recoveryForm);
            } else if (event === "SIGNED_OUT") {
                currentUser = null;
                if (dialog.open && profile.hidden === false) showForm(signInForm, false);
            } else if (["SIGNED_IN", "USER_UPDATED", "INITIAL_SESSION"].includes(event) && currentUser && dialog.open && profile.hidden === false) {
                showProfile();
            }
        });
        const { data, error } = await client.auth.getSession();
        if (error) throw error;
        currentUser = data.session?.user || currentUser;
        return client;
    }
    function friendlyError(error) {
        const text = `${error?.code || ""} ${error?.message || ""}`.toLowerCase();
        if (text.includes("invalid login") || text.includes("invalid_credentials")) return message("errorCredentials");
        if (text.includes("email not confirmed") || text.includes("email_not_confirmed")) return message("errorUnconfirmed");
        if (text.includes("rate limit") || text.includes("too many requests") || text.includes("over_email_send_rate_limit")) return message("errorRateLimit");
        if (text.includes("password should be at least") || text.includes("password is too short") || text.includes("weak_password")) return message("shortPassword");
        if (text.includes("failed to fetch") || text.includes("networkerror") || text.includes("load failed")) return message("errorNetwork");
        return message("errorGeneric");
    }
    function setBusy(value, form) {
        busy = value;
        form.querySelectorAll('button[type="submit"], [data-account-signout]').forEach(button => { button.disabled = value; });
        if (value) setStatus(message("loading"));
    }
    function passwordLength(value) { return Array.from(value).length >= 12; }
    async function submit(form, operation) {
        if (busy) return;
        setBusy(true, form);
        try {
            const supabase = await getClient();
            await operation(supabase);
        } catch (error) {
            setStatus(error?.message === "SDK failed to load" || error?.message === "SDK unavailable" ? message("sdkError") : friendlyError(error), "error");
        } finally {
            busy = false;
            form.querySelectorAll('button[type="submit"], [data-account-signout]').forEach(button => { button.disabled = false; });
        }
    }

    if (!SUPABASE_AUTH_ENABLED) {
        status.dataset.accountText = "paused";
        forms.forEach(form => form.querySelectorAll("input, button").forEach(control => { control.disabled = true; }));
        tabs.forEach(tab => tab.addEventListener("click", () => {
            showForm(tab === tabs[0] ? signInForm : registerForm, false);
            status.dataset.accountText = "paused";
            translate();
        }));
        trigger.addEventListener("click", () => {
            if (dialog.open) return;
            translate();
            dialog.showModal();
        });
        close.addEventListener("click", () => dialog.close());
        dialog.addEventListener("click", event => {
            if (event.target !== dialog) return;
            const rect = dialog.getBoundingClientRect();
            if (event.clientX < rect.left || event.clientX >= rect.right || event.clientY < rect.top || event.clientY >= rect.bottom) dialog.close();
        });
        dialog.addEventListener("close", () => {
            forms.forEach(form => form.reset());
            auth.hidden = false;
            profile.hidden = true;
            showForm(signInForm, false);
            trigger.focus();
        });
        document.addEventListener("chudogen:languagechange", translate);
        translate();
        return;
    }

    document.addEventListener("chudogen:languagechange", translate);
    translate();
    tabs.forEach((tab, index) => {
        tab.addEventListener("click", () => { showForm(index ? registerForm : signInForm, false); setStatus(message("ready")); });
        tab.addEventListener("keydown", event => {
            const target = { ArrowLeft: 1 - index, ArrowRight: 1 - index, Home: 0, End: 1 }[event.key];
            if (target === undefined) return;
            event.preventDefault();
            tabs[target].focus();
            tabs[target].click();
        });
    });

    const passwordInput = dialog.querySelector("#account-password");
    const passwordToggle = dialog.querySelector("[data-account-password]");
    passwordToggle.addEventListener("click", () => {
        const visible = passwordInput.type === "password";
        passwordInput.type = visible ? "text" : "password";
        passwordToggle.setAttribute("aria-pressed", String(visible));
        passwordToggle.dataset.accountText = visible ? "hide" : "show";
        translate();
    });
    signInForm.addEventListener("submit", event => {
        event.preventDefault();
        if (!signInForm.reportValidity()) return;
        const values = new FormData(signInForm);
        const email = String(values.get("email")).trim();
        const password = String(values.get("password"));
        const remember = values.get("remember") === "on";
        try { window.localStorage.setItem(STORAGE_CHOICE, String(remember)); } catch { /* session remains usable for this tab */ }
        void submit(signInForm, async supabase => {
            const { data, error } = await supabase.auth.signInWithPassword({ email, password });
            if (error) throw error;
            currentUser = data.user || data.session?.user || null;
            if (!currentUser) throw new Error(message("errorGeneric"));
            recoveryMode = false;
            setStatus(message("ready"), "success");
            showProfile();
        });
    });
    registerForm.addEventListener("submit", event => {
        event.preventDefault();
        if (!registerForm.reportValidity()) return;
        const values = new FormData(registerForm);
        const username = String(values.get("username")).trim();
        const email = String(values.get("email")).trim();
        const password = String(values.get("password"));
        if (!username) return setStatus(message("needUsername"), "error");
        if (!passwordLength(password)) return setStatus(message("shortPassword"), "error");
        if (password !== values.get("confirmPassword")) return setStatus(message("passwordMismatch"), "error");
        if (values.get("terms") !== "on") return setStatus(message("acceptTerms"), "error");
        void submit(registerForm, async supabase => {
            const { data, error } = await supabase.auth.signUp({
                email,
                password,
                options: { data: { username }, emailRedirectTo: appRedirectUrl() },
            });
            if (error) throw error;
            currentUser = data.session?.user || null;
            if (currentUser) {
                setStatus(message("signupDone"), "success");
                showProfile();
            } else {
                registerForm.reset();
                setStatus(message("signupSent"), "success");
            }
        });
    });
    dialog.querySelector("[data-account-forgot]").addEventListener("click", () => {
        const email = signInForm.elements.email.value.trim();
        resetRequestForm.elements.email.value = email;
        showForm(resetRequestForm, false);
        if (!email) resetRequestForm.elements.email.focus();
        setStatus(message("ready"));
    });
    resetRequestForm.addEventListener("submit", event => {
        event.preventDefault();
        if (!resetRequestForm.reportValidity()) return;
        const email = resetRequestForm.elements.email.value.trim();
        void submit(resetRequestForm, async supabase => {
            const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: appRedirectUrl() });
            if (error) throw error;
            setStatus(message("resetSent"), "success");
        });
    });
    recoveryForm.addEventListener("submit", event => {
        event.preventDefault();
        if (!recoveryForm.reportValidity()) return;
        const values = new FormData(recoveryForm);
        const password = String(values.get("password"));
        if (!passwordLength(password)) return setStatus(message("shortPassword"), "error");
        if (password !== values.get("confirmPassword")) return setStatus(message("passwordMismatch"), "error");
        void submit(recoveryForm, async supabase => {
            const { error } = await supabase.auth.updateUser({ password });
            if (error) throw error;
            recoveryMode = false;
            recoveryForm.reset();
            await supabase.auth.signOut({ scope: "local" });
            currentUser = null;
            showForm(signInForm, false);
            setStatus(message("passwordUpdated"), "success");
        });
    });
    dialog.querySelector("[data-account-signout]").addEventListener("click", () => {
        void submit(profile, async supabase => {
            const { error } = await supabase.auth.signOut({ scope: "local" });
            if (error) throw error;
            currentUser = null;
            showForm(signInForm, false);
            setStatus(message("signedOut"), "success");
        });
    });
    dialog.querySelector("[data-account-back]").addEventListener("click", () => {
        recoveryMode = false;
        showForm(signInForm);
        setStatus(message("ready"));
    });

    trigger.addEventListener("click", () => {
        if (dialog.open) return;
        translate();
        dialog.showModal();
        setStatus(message("ready"));
        void getClient().then(() => {
            if (!dialog.open || recoveryMode) return;
            if (currentUser) showProfile();
            else if (!signInForm.hidden) signInForm.elements.email.focus();
        }).catch(() => {
            if (dialog.open) setStatus(message("sdkError"), "error");
        });
    });
    close.addEventListener("click", () => dialog.close());
    dialog.addEventListener("click", event => {
        if (event.target !== dialog) return;
        const rect = dialog.getBoundingClientRect();
        if (event.clientX < rect.left || event.clientX >= rect.right || event.clientY < rect.top || event.clientY >= rect.bottom) dialog.close();
    });
    dialog.addEventListener("close", () => {
        forms.forEach(form => form.reset());
        passwordInput.type = "password";
        passwordToggle.setAttribute("aria-pressed", "false");
        passwordToggle.dataset.accountText = "show";
        auth.hidden = false;
        profile.hidden = true;
        if (!recoveryMode) showForm(signInForm, false);
        trigger.focus();
    });
})();
