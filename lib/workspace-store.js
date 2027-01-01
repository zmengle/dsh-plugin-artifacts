/**
 * 从 DSH 的 workspace 登记表里取工作区主目录（只读兜底）。
 *
 * v3 的路径在 environments[defaultEnvironmentId].resources 里，第一个 kind=dir 是主目录；
 * 同时兼容 v2 的 workspaces[id].path，方便旧安装和回滚。
 */

function nonEmpty(value) {
  return typeof value === 'string' && value.trim() !== ''
}

export function mainDirectoryOf(entry, environments) {
  if (entry === null || typeof entry !== 'object') return ''
  if (nonEmpty(entry.path)) return entry.path.trim()
  if (!nonEmpty(entry.defaultEnvironmentId)) return ''
  const environment = environments?.[entry.defaultEnvironmentId]
  const resources = Array.isArray(environment?.resources) ? environment.resources : []
  const directory = resources.find((resource) => (
    resource !== null && typeof resource === 'object' && resource.kind === 'dir' && nonEmpty(resource.path)
  ))
  return directory === undefined ? '' : directory.path.trim()
}

/** 按 global.workspaceIds 的顺序返回所有能解析出主目录的候选路径。 */
export function workspaceCandidatesFromRaw(raw) {
  const table = raw?.tables?.workspaces ?? {}
  const environments = raw?.tables?.environments ?? {}
  const ordered = Array.isArray(raw?.global?.workspaceIds) && raw.global.workspaceIds.length > 0
    ? raw.global.workspaceIds
    : Object.keys(table)
  const candidates = ordered
    .map((id) => mainDirectoryOf(table[id], environments))
    .filter((path) => path !== '')
  return candidates
}
