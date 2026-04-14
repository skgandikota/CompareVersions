# CompareVersions GitHub Action

Compare two semantic version strings. Returns the diff type (major/minor/patch), whether the version bumped, and parsed components. Supports `v` prefix and prerelease tags.

## Inputs

| Input      | Required | Description |
|------------|----------|-------------|
| `current`  | **Yes**  | Current/new version (e.g. `2.1.0`, `v2.1.0-beta.1`) |
| `previous` | **Yes**  | Previous/old version to compare against |

## Outputs

| Output           | Description |
|------------------|-------------|
| `diff`           | `major`, `minor`, `patch`, `prerelease`, `none`, or `downgrade` |
| `bumped`         | `true` if current > previous |
| `is_major`       | `true` if major version changed |
| `is_minor`       | `true` if minor version changed |
| `is_patch`       | `true` if patch version changed |
| `is_prerelease`  | `true` if current is a prerelease |
| `result`         | `1` (upgrade), `-1` (downgrade), `0` (equal) |
| `current_major`  | Major of current |
| `current_minor`  | Minor of current |
| `current_patch`  | Patch of current |
| `previous_major` | Major of previous |
| `previous_minor` | Minor of previous |
| `previous_patch` | Patch of previous |

## Examples

### Gate release on version bump

```yaml
- name: Get previous version
  id: prev
  uses: skgandikota/FetchUrl@v2
  with:
    url: "https://api.github.com/repos/${{ github.repository }}/releases/latest"
    headers: '{"Authorization": "Bearer ${{ secrets.GITHUB_TOKEN }}"}'

- name: Parse previous tag
  id: prev_tag
  uses: skgandikota/ParseJSON@v1
  with:
    json: "${{ steps.prev.outputs.body }}"
    path: "tag_name"

- name: Compare
  id: cmp
  uses: skgandikota/CompareVersions@v1
  with:
    current: "v2.1.0"
    previous: "${{ steps.prev_tag.outputs.value }}"

- name: Only release on bump
  if: steps.cmp.outputs.bumped == 'true'
  run: echo "Releasing! Diff type: ${{ steps.cmp.outputs.diff }}"
```

### Conditional major version alert

```yaml
- name: Compare
  id: cmp
  uses: skgandikota/CompareVersions@v1
  with:
    current: "${{ github.event.inputs.version }}"
    previous: "${{ steps.current_version.outputs.value }}"

- name: Alert on major bump
  if: steps.cmp.outputs.is_major == 'true'
  uses: skgandikota/NotifyAll@v1
  with:
    webhook_url: ${{ secrets.SLACK_WEBHOOK }}
    title: "Major Version Bump!"
    message: "Version changed from ${{ github.event.inputs.version }}"
    status: "warning"
```

## License

MIT
