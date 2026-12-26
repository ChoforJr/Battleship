export function createTouchInteractionState() {
  let placement = null;
  let shot = null;

  return {
    setPlacement(nextPlacement) {
      placement = nextPlacement;
    },
    getPlacement() {
      return placement;
    },
    clearPlacement() {
      placement = null;
    },
    setShot(row, column, commit) {
      shot = { row, column, commit };
    },
    getShot() {
      return shot;
    },
    clearShot() {
      shot = null;
    },
    confirmShot() {
      if (!shot) return false;
      const pending = shot;
      shot = null;
      pending.commit(pending.row, pending.column);
      return true;
    },
  };
}
