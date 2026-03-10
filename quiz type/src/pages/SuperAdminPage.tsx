import SuperAdminDashboard from "../components/SuperAdminDashboard";

type Props = {}

function SuperAdminPage(props: Props) {
    return (
        <div style={{ backgroundColor: "#F4F7F6", minHeight: "100vh" }}>
            <SuperAdminDashboard />
        </div>
    );
}

export default SuperAdminPage;
