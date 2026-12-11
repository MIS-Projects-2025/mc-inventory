import Dropdown from "@/Components/sidebar/Dropdown";
import SidebarLink from "@/Components/sidebar/SidebarLink";
import { usePage } from "@inertiajs/react";

export default function NavLinks() {
    const { emp_data } = usePage().props;
    return (
        <nav
            className="flex flex-col flex-grow space-y-1 overflow-y-auto"
            style={{ scrollbarWidth: "none" }}
        >
            <SidebarLink
                href={route("dashboard")}
                label="Dashboard"
                icon={<i className="fas fa-tachometer-alt"></i>}
            />

            {(["superadmin", "admin", "engineer"].includes(
                emp_data?.emp_role,
            ) ||
                ["17807", "1328", "1836"].includes(emp_data?.emp_id)) && (
                <SidebarLink
                    href={route("ionizer.list.index")}
                    label="Ionizer List"
                    icon={<i className="fa-solid fa-fan"></i>}
                    // notifications={5}
                />
            )}
            {(["superadmin", "admin", "engineer"].includes(
                emp_data?.emp_role,
            ) ||
                (["pmtech"].includes(emp_data?.emp_role) &&
                    ["1742"].includes(emp_data?.emp_id))) && (
                <div>
                    {/* <SidebarLink
                href={route("machine.list.index")}
                label="Machine Lists"
                icon={
                   <i className="fas fa-gears"></i>
                }
                        // notifications={5}
            /> */}

                    <SidebarLink
                        href={route("tnr.machine.index")}
                        label="TNR Machine"
                        icon={<i className="fas fa-gear"></i>}
                        // notifications={5}
                    />

                    <SidebarLink
                        href={route("non.tnr.machine.index")}
                        label="Non-TNR Machine"
                        icon={<i className="fas fa-gears"></i>}
                        // notifications={5}
                    />
                </div>
            )}

            {(["superadmin", "admin", "engineer"].includes(
                emp_data?.emp_role,
            ) ||
                (["pmtech"].includes(emp_data?.emp_role) &&
                    ["1836", "1742"].includes(emp_data?.emp_id))) && (
                <div>
                    <SidebarLink
                        href={route("dthm.index")}
                        label="DTHM List"
                        icon={
                            <i className="fa-solid fa-tachograph-digital"></i>
                        }
                        // notifications={5}
                    />
                </div>
            )}

            <SidebarLink
                href={route("harddown.index")}
                //  href={route("maintenance")}
                label="hard down report"
                icon={
                    <i className="fa-solid fa-down-left-and-up-right-to-center"></i>
                }
                // notifications={5}
            />

            <SidebarLink
                href={route("writeoff.index")}
                label="Write Off Machines"
                icon={<i className="fa-solid fa-ban"></i>}
                // notifications={5}
            />

            {(["superadmin", "admin", "engineer"].includes(
                emp_data?.emp_role,
            ) ||
                (["pmtech"].includes(emp_data?.emp_role) &&
                    ["1742"].includes(emp_data?.emp_id))) && (
                <div>
                    <SidebarLink
                        href={route("admin")}
                        label="Administrators"
                        icon={<i className="fa-solid fa-user-tie"></i>}
                        // notifications={5}
                    />
                </div>
            )}
        </nav>
    );
}
