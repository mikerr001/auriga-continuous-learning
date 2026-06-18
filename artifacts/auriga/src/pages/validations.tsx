import { useState } from "react";
import { 
  useListValidations, 
  useCreateValidation,
  getListValidationsQueryKey
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Plus, Search, FileText } from "lucide-react";

const schema = z.object({
  title: z.string().min(1, "Title is required"),
  modelVersion: z.string().min(1, "Model Version is required"),
  result: z.enum(["pass", "fail", "regression", "improvement"]),
  accuracyScore: z.coerce.number().min(0).max(1).optional(),
  precisionScore: z.coerce.number().min(0).max(1).optional(),
  recallScore: z.coerce.number().min(0).max(1).optional(),
  f1Score: z.coerce.number().min(0).max(1).optional(),
  notes: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

export function Validations() {
  const queryClient = useQueryClient();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  
  const { data: items, isLoading } = useListValidations();
  const createMutation = useCreateValidation();

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      title: "",
      modelVersion: "",
      result: "pass",
    },
  });

  const onSubmit = (data: FormValues) => {
    createMutation.mutate(
      { data: data as any },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListValidationsQueryKey() });
          setIsCreateOpen(false);
          form.reset();
        },
      }
    );
  };

  const filtered = items?.filter(item => 
    item.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
    item.modelVersion.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6 flex flex-col h-full">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-mono font-bold tracking-tight text-primary">
          VALIDATION_REPORTS
        </h1>
        
        <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
          <DialogTrigger asChild>
            <Button className="font-mono text-xs rounded-sm">
              <Plus className="w-4 h-4 mr-2" /> NEW_REPORT
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[600px] border-primary/20 bg-card rounded-sm">
            <DialogHeader>
              <DialogTitle className="font-mono text-primary flex items-center gap-2">
                <FileText className="w-4 h-4" /> SUBMIT_VALIDATION_REPORT
              </DialogTitle>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="title"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="font-mono text-xs text-muted-foreground">TITLE</FormLabel>
                        <FormControl>
                          <Input placeholder="Report title..." className="font-mono text-sm rounded-sm bg-background border-border" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="modelVersion"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="font-mono text-xs text-muted-foreground">MODEL_VERSION</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g. v2.4.1" className="font-mono text-sm rounded-sm bg-background border-border" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                
                <FormField
                  control={form.control}
                  name="result"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="font-mono text-xs text-muted-foreground">RESULT</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger className="font-mono text-xs rounded-sm border-border bg-background">
                            <SelectValue placeholder="Select result" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent className="rounded-sm font-mono text-xs border-border">
                          <SelectItem value="pass">PASS</SelectItem>
                          <SelectItem value="fail">FAIL</SelectItem>
                          <SelectItem value="regression">REGRESSION</SelectItem>
                          <SelectItem value="improvement">IMPROVEMENT</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-4 gap-4">
                  <FormField control={form.control} name="accuracyScore" render={({field}) => (
                    <FormItem><FormLabel className="font-mono text-[10px] text-muted-foreground">ACCURACY</FormLabel><FormControl><Input type="number" step="0.01" className="font-mono text-sm rounded-sm bg-background border-border" {...field} value={field.value || ''}/></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name="precisionScore" render={({field}) => (
                    <FormItem><FormLabel className="font-mono text-[10px] text-muted-foreground">PRECISION</FormLabel><FormControl><Input type="number" step="0.01" className="font-mono text-sm rounded-sm bg-background border-border" {...field} value={field.value || ''} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name="recallScore" render={({field}) => (
                    <FormItem><FormLabel className="font-mono text-[10px] text-muted-foreground">RECALL</FormLabel><FormControl><Input type="number" step="0.01" className="font-mono text-sm rounded-sm bg-background border-border" {...field} value={field.value || ''} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name="f1Score" render={({field}) => (
                    <FormItem><FormLabel className="font-mono text-[10px] text-muted-foreground">F1</FormLabel><FormControl><Input type="number" step="0.01" className="font-mono text-sm rounded-sm bg-background border-border" {...field} value={field.value || ''} /></FormControl><FormMessage /></FormItem>
                  )} />
                </div>

                <div className="flex justify-end pt-4">
                  <Button type="submit" disabled={createMutation.isPending} className="font-mono text-xs rounded-sm">
                    {createMutation.isPending ? "SAVING..." : "SAVE_RECORD"}
                  </Button>
                </div>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="flex items-center gap-2 bg-card border border-border p-2 rounded-sm">
        <Search className="w-4 h-4 text-muted-foreground ml-2" />
        <Input 
          placeholder="Search validations..." 
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="border-0 bg-transparent focus-visible:ring-0 font-mono text-sm rounded-none"
        />
      </div>

      <div className="flex-1 rounded-sm border border-border bg-card overflow-auto">
        <Table>
          <TableHeader className="bg-muted/50 sticky top-0 z-10 backdrop-blur">
            <TableRow className="border-border">
              <TableHead className="font-mono text-[10px] text-muted-foreground w-20">ID</TableHead>
              <TableHead className="font-mono text-[10px] text-muted-foreground">MODEL</TableHead>
              <TableHead className="font-mono text-[10px] text-muted-foreground">TITLE</TableHead>
              <TableHead className="font-mono text-[10px] text-muted-foreground">METRICS</TableHead>
              <TableHead className="font-mono text-[10px] text-muted-foreground text-right">RESULT</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-8 font-mono text-sm text-primary animate-pulse">
                  LOADING_RECORDS...
                </TableCell>
              </TableRow>
            ) : filtered?.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-8 font-mono text-sm text-muted-foreground">
                  NO_RECORDS_FOUND
                </TableCell>
              </TableRow>
            ) : (
              filtered?.map((item) => (
                <TableRow key={item.id} className="border-border hover:bg-muted/20 transition-colors">
                  <TableCell className="font-mono text-xs text-muted-foreground">#{item.id}</TableCell>
                  <TableCell className="font-mono text-xs text-primary">{item.modelVersion}</TableCell>
                  <TableCell className="font-mono text-sm">{item.title}</TableCell>
                  <TableCell>
                    <div className="flex gap-2 text-xs font-mono text-muted-foreground">
                      <span title="Accuracy">A:{(item.accuracyScore||0).toFixed(2)}</span>
                      <span title="Precision">P:{(item.precisionScore||0).toFixed(2)}</span>
                      <span title="Recall">R:{(item.recallScore||0).toFixed(2)}</span>
                      <span title="F1">F:{(item.f1Score||0).toFixed(2)}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <Badge 
                      variant="outline"
                      className={`font-mono text-[10px] rounded-none uppercase ${
                        item.result === 'fail' || item.result === 'regression' ? 'border-destructive text-destructive bg-destructive/10' : 
                        item.result === 'improvement' ? 'border-primary text-primary bg-primary/10' : 
                        'border-green-500 text-green-500 bg-green-500/10'
                      }`}
                    >
                      {item.result}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
