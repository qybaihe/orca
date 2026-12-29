import { useMemo } from 'react'
import type { WorkspaceStatusDefinition } from '../../../../../../shared/worktree/types'
import { getWorkspaceStatusGroupKey } from '#shared/workspace/status/workspace-statuses'
import type { WorktreeDropCommitContext } from './drop-commit-context'
import type { useWorktreeDragRuntime } from './use-runtime'
import type { useWorktreeDragSession } from './use-session'
import type { useWorktreeLineageDropCommit } from './use-lineage-drop-commit'
import { getDragGroupHostHeaderKey, hostScopedDragGroupKey } from './groups'
import { getFullDropIndexForWorktreeDragUnit } from './worktree-drag-units'

export function useWorktreeDropCommitContext(args: {
  scrollRef: React.RefObject<HTMLDivElement | null>
  workspaceStatuses: readonly WorkspaceStatusDefinition[]
  session: ReturnType<typeof useWorktreeDragSession>
  lineageDrop: ReturnType<typeof useWorktreeLineageDropCommit>
  runtime: ReturnType<typeof useWorktreeDragRuntime>
  onMoveWorktreesToStatus: WorktreeDropCommitContext['onMoveWorktreesToStatus']
  onMoveWorktreesToStatusAtIndex: WorktreeDropCommitContext['onMoveWorktreesToStatusAtIndex']
  onReorderWorktrees: WorktreeDropCommitContext['onReorderWorktrees']
  onPinWorktrees: WorktreeDropCommitContext['onPinWorktrees']
}): WorktreeDropCommitContext {
  const { scrollRef, workspaceStatuses, session, lineageDrop, runtime } = args
  const {
    onMoveWorktreesToStatus,
    onMoveWorktreesToStatusAtIndex,
    onReorderWorktrees,
    onPinWorktrees
  } = args
  const { worktreePointerDragRef } = runtime
  const { worktreeDragSessionRef, getWorktreeDragUnitGroups } = session
  return useMemo<WorktreeDropCommitContext>(() => {
    // Read confirmed copies at drop time because IDs alone also name other-host twins.
    const draggedCopies = () =>
      worktreePointerDragRef.current?.draggedCopies ?? worktreeDragSessionRef.current?.draggedCopies
    const sourceGroupKey = () =>
      worktreePointerDragRef.current?.sourceGroupKey ??
      worktreeDragSessionRef.current?.sourceGroupKey
    return {
      scrollRef,
      workspaceStatuses,
      getWorktreeDragGroups: session.getWorktreeDragGroups,
      getWorktreeDragUnitGroups,
      computeWorktreeDrop: session.computeWorktreeDrop,
      computeWorktreeStatusDrop: session.computeWorktreeStatusDrop,
      refreshWorktreeDragSession: session.refreshWorktreeDragSession,
      getEligibleLineageDropTarget: lineageDrop.getEligibleLineageDropTarget,
      commitWorktreeLineageParentDrop: lineageDrop.commitWorktreeLineageParentDrop,
      captureParentRetention: lineageDrop.captureParentRetention,
      clearReorderedWorktreeParents: lineageDrop.clearReorderedWorktreeParents,
      clearWorktreeDrag: runtime.clearWorktreeDrag,
      onMoveWorktreesToStatus: (worktreeIds, status) =>
        onMoveWorktreesToStatus(worktreeIds, status, draggedCopies()),
      onMoveWorktreesToStatusAtIndex: (drop) => {
        const fromGroupKey = drop.sourceGroupKey ?? sourceGroupKey()
        // Why: computeWorktreeStatusDrop indexes drag units; moveWorktreesToStatusAtIndex ranks full rows.
        return onMoveWorktreesToStatusAtIndex({
          ...drop,
          sourceGroupKey: fromGroupKey,
          draggedCopies: draggedCopies(),
          dropIndex: getFullDropIndexForWorktreeDragUnit({
            groups: getWorktreeDragUnitGroups(),
            sourceGroupKey: hostScopedDragGroupKey(
              getWorkspaceStatusGroupKey(drop.status),
              fromGroupKey ? getDragGroupHostHeaderKey(fromGroupKey) : null
            ),
            dropIndex: drop.dropIndex
          })
        })
      },
      onReorderWorktrees: (reorder) =>
        onReorderWorktrees({ ...reorder, draggedCopies: draggedCopies() }),
      onPinWorktrees: (worktreeIds) => onPinWorktrees(worktreeIds, draggedCopies())
    }
  }, [
    lineageDrop.clearReorderedWorktreeParents,
    lineageDrop.commitWorktreeLineageParentDrop,
    lineageDrop.getEligibleLineageDropTarget,
    onMoveWorktreesToStatus,
    onMoveWorktreesToStatusAtIndex,
    onPinWorktrees,
    onReorderWorktrees,
    runtime.clearWorktreeDrag,
    scrollRef,
    lineageDrop.captureParentRetention,
    session.computeWorktreeDrop,
    session.computeWorktreeStatusDrop,
    session.refreshWorktreeDragSession,
    session.getWorktreeDragGroups,
    getWorktreeDragUnitGroups,
    workspaceStatuses,
    worktreeDragSessionRef,
    worktreePointerDragRef
  ])
}
