# TODO: Add Transferred Machine Card to Dashboard

## Steps

### Step 1: DashboardController.php

- [x] Add `$transferredMachines` count query with same location/platform filters
- [x] Pass to Inertia render

### Step 2: Dashboard.jsx

- [x] Import `ArrowRightLeft` icon from lucide-react
- [x] Receive `transferredMachines` prop
- [x] Add "Transferred Machine" card in the grid after Write-Off card
- [x] Filter "transferred" out of dynamic status cards to avoid duplication

### Step 3: Done

- [x] Backend and frontend changes complete
- [ ] Verify the page loads without errors (user to test)
