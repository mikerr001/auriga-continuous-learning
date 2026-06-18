import { useState } from "react";
import { 
  useListKnowledgeEntries, 
  useCreateKnowledgeEntry, 
  useDeleteKnowledgeEntry,
  getListKnowledgeEntriesQueryKey
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Plus, Search, Trash2, BookOpen } from "lucide-react";

const schema = z.object({
  title: z.string().min(1, "Title is required"),
  category: z.enum(["lesson_learned", "resolved_issue", "known_limitation", "engineering_decision", "research_finding"]),
  content: z.string().min(1, "Content is required"),
  tags: z.string().optional(),
  author: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

export function KnowledgeBase() {
  const queryClient = useQueryClient();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  
  const { data: items, isLoading } = useListKnowledgeEntries();
  const createMutation = useCreateKnowledgeEntry();
  const deleteMutation = useDeleteKnowledgeEntry();

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      title: "",
      category: "lesson_learned",
      content: "",
      tags: "",
      author: "",
    },
  });

  const onSubmit = (data: FormValues) => {
    createMutation.mutate(
      { data: data as any },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListKnowledgeEntriesQueryKey() });
          setIsCreateOpen(false);
          form.reset();
        },
      }
    );
  };

  const handleDelete = (id: number) => {
    if (confirm("Delete this entry?")) {
      deleteMutation.mutate(
        { id },
        {
          onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: getListKnowledgeEntriesQueryKey() });
          },
        }
      );
    }
  };

  const filtered = items?.filter(item => 
    item.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
    item.content.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6 flex flex-col h-full">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-mono font-bold tracking-tight text-primary">
          KNOWLEDGE_BASE
        </h1>
        
        <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
          <DialogTrigger asChild>
            <Button className="font-mono text-xs rounded-sm">
              <Plus className="w-4 h-4 mr-2" /> ADD_ENTRY
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[800px] border-primary/20 bg-card rounded-sm">
            <DialogHeader>
              <DialogTitle className="font-mono text-primary flex items-center gap-2">
                <BookOpen className="w-4 h-4" /> NEW_ENTRY
              </DialogTitle>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="title"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="font-mono text-xs text-muted-foreground">TITLE</FormLabel>
                      <FormControl>
                        <Input placeholder="Title of the entry..." className="font-mono text-sm rounded-sm bg-background border-border" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="category"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="font-mono text-xs text-muted-foreground">CATEGORY</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger className="font-mono text-xs rounded-sm border-border bg-background">
                              <SelectValue placeholder="Select category" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent className="rounded-sm font-mono text-xs border-border">
                            <SelectItem value="lesson_learned">LESSON_LEARNED</SelectItem>
                            <SelectItem value="resolved_issue">RESOLVED_ISSUE</SelectItem>
                            <SelectItem value="known_limitation">KNOWN_LIMITATION</SelectItem>
                            <SelectItem value="engineering_decision">ENGINEERING_DECISION</SelectItem>
                            <SelectItem value="research_finding">RESEARCH_FINDING</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="author"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="font-mono text-xs text-muted-foreground">AUTHOR</FormLabel>
                        <FormControl>
                          <Input placeholder="Who wrote this?" className="font-mono text-sm rounded-sm bg-background border-border" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="content"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="font-mono text-xs text-muted-foreground">CONTENT</FormLabel>
                      <FormControl>
                        <Textarea placeholder="Detailed content..." className="min-h-[200px] font-mono text-sm rounded-sm bg-background border-border" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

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
          placeholder="Search knowledge base..." 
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
              <TableHead className="font-mono text-[10px] text-muted-foreground">CATEGORY</TableHead>
              <TableHead className="font-mono text-[10px] text-muted-foreground">TITLE</TableHead>
              <TableHead className="font-mono text-[10px] text-muted-foreground">AUTHOR</TableHead>
              <TableHead className="font-mono text-[10px] text-muted-foreground text-right w-20">ACTIONS</TableHead>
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
                  <TableCell>
                    <Badge variant="outline" className="font-mono text-[10px] rounded-none uppercase border-border">
                      {item.category}
                    </Badge>
                  </TableCell>
                  <TableCell className="font-mono text-sm">{item.title}</TableCell>
                  <TableCell className="font-mono text-xs text-muted-foreground">{item.author || '—'}</TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive rounded-sm" onClick={() => handleDelete(item.id)}>
                      <Trash2 className="w-4 h-4" />
                    </Button>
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
