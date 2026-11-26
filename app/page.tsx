import { Button } from "@/components/ui/button";
import { Card, CardFooter, CardHeader } from "@/components/ui/card";
import { ServerHealth } from "@/components/health/server-health";

export default function Home() {
  return (
    <div className="space-y-6 p-12">
      <ServerHealth />
      <Card>
        <CardHeader>Form here we will build admin panel</CardHeader>
        <div className=" px-4">
          Lorem ipsum dolor, sit amet consectetur adipisicing elit. Omnis quod
          nostrum ipsa error, possimus laudantium minima reprehenderit
          consectetur quidem delectus quisquam quis vitae! Distinctio magni,
          tempore neque unde consequuntur blanditiis!
        </div>
        <CardFooter className=" justify-between">
          <Button variant={"destructive"}>Cancel</Button>
          <Button>Okay</Button>
        </CardFooter>
      </Card>
    </div>
  );
}
