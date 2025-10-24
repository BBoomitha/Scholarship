import { createClient } from '@supabase/supabase-js'

// Read Supabase config from Vite environment variables.
// Ensure your .env.local (or .env) contains VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY
// Example .env.local:
// VITE_SUPABASE_URL=https://your-project.supabase.co
// VITE_SUPABASE_ANON_KEY=eyJhbGciOiJI...

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

let supabaseClient

if (!supabaseUrl || !supabaseAnonKey) {
	const msg = '[supabase] VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY is not set. Add them to .env.local and restart the dev server.'
	// eslint-disable-next-line no-console
	console.warn(msg)

	// Debug info (do NOT print the keys themselves). This helps verify whether
	// Vite injected the variables. The output will show booleans only.
	// eslint-disable-next-line no-console
	console.debug('[supabase] env presence', { hasUrl: !!supabaseUrl, hasKey: !!supabaseAnonKey })

		// If env vars are missing, provide a local JSON-backed client that stores
		// data in localStorage. This lets the app run offline without Supabase.

		const LOCAL_DB_KEY = 'localdb_v1'
		const LOCAL_SESSION_KEY = 'localdb_session'

		const defaultDb = {
			users: [],
			scholarships: [],
			contributions: []
		}

		function loadDb() {
			try {
				const raw = localStorage.getItem(LOCAL_DB_KEY)
				if (!raw) {
					localStorage.setItem(LOCAL_DB_KEY, JSON.stringify(defaultDb))
					return JSON.parse(JSON.stringify(defaultDb))
				}
				return JSON.parse(raw)
			} catch (e) {
				return JSON.parse(JSON.stringify(defaultDb))
			}
		}

		function saveDb(db) {
			localStorage.setItem(LOCAL_DB_KEY, JSON.stringify(db))
		}

		function loadSession() {
			try {
				return JSON.parse(localStorage.getItem(LOCAL_SESSION_KEY)) || null
			} catch (e) {
				return null
			}
		}

		function saveSession(session) {
			if (session) localStorage.setItem(LOCAL_SESSION_KEY, JSON.stringify(session))
			else localStorage.removeItem(LOCAL_SESSION_KEY)
		}

		const genId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8)

		function createLocalClient() {
			let db = loadDb()
			let session = loadSession()
			const authListeners = new Set()

			function notifyAuth(event, sess) {
				authListeners.forEach((cb) => {
					try { cb(event, sess) } catch (e) { /* ignore */ }
				})
			}

			const auth = {
				getSession: () => Promise.resolve({ data: { session } }),
				onAuthStateChange: (cb) => {
					authListeners.add(cb)
					const subscription = { unsubscribe: () => authListeners.delete(cb) }
					return { data: { subscription } }
				},
				signUp: async ({ email, password }) => {
					const id = genId()
					const user = { id, email, user_metadata: { name: email.split('@')[0] }, password }
					db.users.push(user)
					saveDb(db)
					session = { user }
					saveSession(session)
					notifyAuth('SIGNED_IN', session)
					return { data: { user } }
				},
				signInWithPassword: async ({ email, password }) => {
					const user = db.users.find(u => u.email === email && u.password === password)
					if (!user) return { data: null, error: new Error('Invalid credentials') }
					session = { user }
					saveSession(session)
					notifyAuth('SIGNED_IN', session)
					return { data: { user } }
				},
				signOut: async () => {
					session = null
					saveSession(null)
					notifyAuth('SIGNED_OUT', null)
					return { error: null }
				}
			}

			function matchFilters(row, filters) {
				if (!filters || filters.length === 0) return true
				return filters.every(f => row[f.column] === f.value)
			}

			function from(table) {
				let filters = []
				return {
					select: (cols = '*', opts = {}) => {
						const rows = (db[table] || []).filter(r => matchFilters(r, filters))
						if (opts.head) return Promise.resolve({ count: rows.length })
						return Promise.resolve({ data: rows })
					},
					insert: (items) => {
						const arr = items.map(it => ({ id: genId(), ...it }))
						db[table] = db[table] || []
						db[table].push(...arr)
						saveDb(db)
						return Promise.resolve({ data: arr })
					},
					update: (patch) => {
						let updated = []
						db[table] = db[table] || []
						db[table] = db[table].map(row => {
							if (matchFilters(row, filters)) {
								const newRow = { ...row, ...patch }
								updated.push(newRow)
								return newRow
							}
							return row
						})
						saveDb(db)
						return Promise.resolve({ data: updated })
					},
					eq: (column, value) => { filters.push({ column, value }); return this },
				}
			}

			return { from, auth }
		}

		// instantiate local client
		supabaseClient = createLocalClient()
} else {
	supabaseClient = createClient(supabaseUrl, supabaseAnonKey)
}

export const supabase = supabaseClient
