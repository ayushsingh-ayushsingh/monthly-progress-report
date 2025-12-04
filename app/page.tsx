import ProfileDropdown from "@/components/layouts/profile-dropdown";
import HomePage from "@/components/pages/home";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

export default async function Home() {
    const session = await auth.api.getSession({
        headers: await headers(),
    });

    if (!session) {
        redirect("/login");
    }

    return (
        <div>
            <ProfileDropdown />
            <HomePage userId={session.user.id} />
        </div>
    );
}
