import { useEffect, useMemo, useState } from 'react'
import { Check, CircleAlert, CircleCheck, LoaderCircle, Plus, X } from 'lucide-react'
import { listMembers, saveMemberModules } from '../api/accessApi'
import type { SystemMember } from '../api/accessApi'
import { ArcMotif } from '../components/ArcMotif'
import { useAdminSystems } from '../hooks/useAdminSystems'
import { useAuth } from '../hooks/useAuth'
import { splitModuleName, systemInfo } from '../rbac/systems'
import type { SystemCode, SystemModule } from '../rbac/systems'

function initials(name: string): string {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('')
}

function ModuleName({ module }: { module: SystemModule }) {
  const { title, detail } = splitModuleName(module.name)
  return (
    <span className="module-name">
      <span className="module-name__title">{title}</span>
      {detail && <span className="module-name__detail">{detail}</span>}
    </span>
  )
}

/** System admins (and the super admin) give modules to people in a system. */
export function ModuleAccessPage() {
  const { user } = useAuth()
  const adminSystems = useAdminSystems()
  const [picked, setPicked] = useState<SystemCode | null>(null)
  const system = picked ?? adminSystems?.[0] ?? null

  const [members, setMembers] = useState<SystemMember[] | null>(null)
  const [memberId, setMemberId] = useState<string | null>(null)
  const [draft, setDraft] = useState<string[]>([])
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')

  useEffect(() => {
    if (!system) return
    let active = true
    listMembers(system)
      .then((result) => {
        if (!active) return
        setMembers(result)
        setMemberId(result[0]?.id ?? null)
        setDraft(result[0]?.modules ?? [])
      })
      .catch((err: unknown) => {
        if (!active) return
        setMembers([])
        setError(err instanceof Error ? err.message : 'Unable to load.')
      })
    return () => {
      active = false
    }
  }, [system])

  const info = system ? systemInfo(system) : null
  const member = members?.find((item) => item.id === memberId) ?? null
  const isAdmin = member?.level === 'admin'
  const dirty = useMemo(() => {
    if (!member || isAdmin) return false
    const saved = new Set(member.modules)
    return draft.length !== saved.size || draft.some((id) => !saved.has(id))
  }, [draft, member, isAdmin])

  const confirmLeave = () =>
    !dirty || window.confirm('You have unsaved changes. Leave without saving?')

  const pickSystem = (code: SystemCode) => {
    if (!confirmLeave()) return
    setMembers(null)
    setError('')
    setMessage('')
    setPicked(code)
  }

  const pickMember = (next: SystemMember) => {
    if (next.id === memberId || !confirmLeave()) return
    setMemberId(next.id)
    setDraft(next.modules)
    setError('')
    setMessage('')
  }

  const toggle = (id: string) => {
    setMessage('')
    setDraft((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
    )
  }

  const save = async () => {
    if (!system || !member) return
    setSaving(true)
    setError('')
    try {
      const updated = await saveMemberModules(system, member.id, draft)
      setMembers((current) =>
        current
          ? current.map((item) => (item.id === updated.id ? updated : item))
          : current,
      )
      setMessage('Saved.')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.')
    } finally {
      setSaving(false)
    }
  }

  if (!user) return null

  const modules = info?.modules ?? []
  const given = isAdmin ? modules : modules.filter((m) => draft.includes(m.id))
  const available = isAdmin ? [] : modules.filter((m) => !draft.includes(m.id))
  const firstName = member?.name.split(' ')[0] ?? ''

  return (
    <div className="module-access">
      <section className="hero">
        <div className="hero__bg">
          <ArcMotif className="hero__arcs" />
        </div>
        <div className="hero__content">
          <p className="hero__eyebrow">
            {user.role === 'superadmin' ? 'Super admin' : 'System admin'}
          </p>
          <h1 className="hero__title">Module access</h1>
          <p className="hero__text">
            Choose which modules each person can use in your system.
          </p>
          {adminSystems && adminSystems.length > 0 && system && (
            <label className="module-access__system">
              <span className="visually-hidden">System</span>
              <select
                value={system}
                onChange={(event) => pickSystem(event.target.value as SystemCode)}
              >
                {adminSystems.map((code) => (
                  <option key={code} value={code}>
                    {systemInfo(code).name}
                  </option>
                ))}
              </select>
            </label>
          )}
        </div>
      </section>

      {error && (
        <div className="form-error" role="alert">
          <CircleAlert size={16} aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {adminSystems === null || (system && members === null) ? (
        <p className="approvals__loading">
          <LoaderCircle className="spin" size={18} aria-hidden="true" /> Loading
        </p>
      ) : adminSystems.length === 0 ? (
        <div className="empty">
          <p className="empty__title">You are not an admin of any system yet</p>
          <p className="empty__text">
            The super admin makes a person the admin of a system.
          </p>
        </div>
      ) : !members || members.length === 0 ? (
        <div className="empty">
          <p className="empty__title">No one can open {info?.name} yet</p>
          <p className="empty__text">
            People are added when the super admin approves their account.
          </p>
        </div>
      ) : (
        <div className="module-access__layout">
          <div className="module-access__people">
            <h2>People in this system</h2>
            {members.map((item) => {
              const count = item.level === 'admin' ? modules.length : item.modules.length
              return (
                <button
                  key={item.id}
                  type="button"
                  className="module-access__person"
                  aria-pressed={item.id === memberId}
                  onClick={() => pickMember(item)}
                >
                  <span className="module-access__avatar" aria-hidden="true">
                    {initials(item.name)}
                  </span>
                  <span className="module-access__who">
                    <span className="module-access__name">{item.name}</span>
                    <span className="module-access__meta">
                      {item.level === 'admin'
                        ? 'Admin · all modules'
                        : `${count} of ${modules.length} modules`}
                    </span>
                    <span className="module-access__bar" aria-hidden="true">
                      <span style={{ width: `${(count / modules.length) * 100}%` }} />
                    </span>
                  </span>
                  {item.level === 'admin' && <span className="level-pill level-pill--admin">Admin</span>}
                </button>
              )
            })}
          </div>

          {member && (
            <div className="module-access__panel">
              <div className="module-access__head">
                <span className="module-access__avatar" aria-hidden="true">
                  {initials(member.name)}
                </span>
                <div className="module-access__who">
                  <h2 className="module-access__name">{member.name}</h2>
                  <p className="module-access__meta">{member.email}</p>
                </div>
                {!isAdmin && (
                  <div className="module-access__bulk">
                    <button type="button" onClick={() => setDraft(modules.map((m) => m.id))}>
                      Select all
                    </button>
                    <button type="button" onClick={() => setDraft([])}>
                      Clear
                    </button>
                  </div>
                )}
              </div>

              {isAdmin && (
                <p className="module-access__note">
                  {member.name} is the {info?.name} admin, so they can use every module.
                </p>
              )}

              <div className="module-access__split">
                {!isAdmin && (
                  <div className="module-access__available">
                    <h3>
                      Available modules <span>{available.length}</span>
                    </h3>
                    {available.length === 0 ? (
                      <p className="module-access__empty">Every module is given.</p>
                    ) : (
                      available.map((module) => (
                        <button
                          key={module.id}
                          type="button"
                          className="module-access__row"
                          aria-label={`Give ${module.name}`}
                          onClick={() => toggle(module.id)}
                        >
                          <ModuleName module={module} />
                          <span className="module-access__give" aria-hidden="true">
                            <Plus size={14} /> Give
                          </span>
                        </button>
                      ))
                    )}
                  </div>
                )}

                <div className="module-access__given">
                  <ArcMotif className="module-access__arcs" />
                  <h3>
                    {firstName} can use{' '}
                    <span>
                      {given.length} of {modules.length}
                    </span>
                  </h3>
                  {given.length === 0 ? (
                    <p className="module-access__hint">
                      Click a module on the left to give access.
                    </p>
                  ) : (
                    given.map((module) =>
                      isAdmin ? (
                        <div key={module.id} className="module-access__chip">
                          <span className="module-access__check" aria-hidden="true">
                            <Check size={14} />
                          </span>
                          <ModuleName module={module} />
                        </div>
                      ) : (
                        <button
                          key={module.id}
                          type="button"
                          className="module-access__chip"
                          aria-label={`Remove ${module.name}`}
                          onClick={() => toggle(module.id)}
                        >
                          <span className="module-access__check" aria-hidden="true">
                            <Check size={14} />
                          </span>
                          <ModuleName module={module} />
                          <X className="module-access__remove" size={16} aria-hidden="true" />
                        </button>
                      ),
                    )
                  )}
                </div>
              </div>

              {!isAdmin && (
                <div className="module-access__foot">
                  <span className="module-access__meta">
                    {draft.length} of {modules.length} modules selected
                    {dirty && ' · unsaved changes'}
                  </span>
                  <span className="module-access__save">
                    <span role="status">
                      {message && (
                        <span className="module-access__saved">
                          <CircleCheck size={16} aria-hidden="true" /> {message}
                        </span>
                      )}
                    </span>
                    <button
                      type="button"
                      className="btn btn--primary"
                      disabled={!dirty || saving}
                      onClick={save}
                    >
                      {saving && <LoaderCircle className="spin" size={16} aria-hidden="true" />}
                      Save access
                    </button>
                  </span>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
