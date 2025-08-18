import { deleteTodoAsync, getTodosAsync, initDatabase, insertTodoAsync, resetTodoPositionAsync, updateTodoAsync, updateTodoPositionAsync } from "@/db/db";
import React, { useEffect, useState } from "react";
import { Alert, Button, PanResponder, SafeAreaView, StyleSheet, Text, TouchableOpacity, View } from "react-native";


interface TodoItem{
    id:number;
    title:string;
    content:string;
    x:number;
    y:number;
}

export default function App(){
    const [todos,setTodos]=useState<TodoItem[]>([]);
    const[title,setTitle]=useState('');
    const[content,setContent]=useState('');

    useEffect(()=>{
        initDatabase().then(loadTodos);
    },[]);

    const loadTodos=async()=>{
        const data=await getTodosAsync();
        setTodos(data);
    }

    const handleAdd=()=>{
        if(todos.length>=10){
            Alert.alert("Please delete one task.Beause limit is 10!");
            return;
        }
        Alert.prompt("New Task","Add Title",[
            {
                text:"Cancel",
                style:"cancel"
            },
            {
                text:"Continue",
                onPress:(titleInput)=>{
                    if(titleInput){
                        Alert.prompt("Detail","Add Content",[
                            {
                                text:"Add",
                                onPress:async(contentInput)=>{
                                    await insertTodoAsync(titleInput,contentInput|| '',20,100+todos.length*80);
                                    loadTodos();
                                }
                            }
                        ])
                    }
                }
            }
        ])
    }

    const handleResetUI=async()=>{
        await resetTodoPositionAsync();
        loadTodos();
    };
    const handleDelete=async(id:number)=>{
        await deleteTodoAsync(id);
        loadTodos();
    };
    const handleEdit=(todo:TodoItem)=>{
        Alert.prompt("Edit","New Title",[
            {
                text:"Cancel",
                style:"cancel"
            },
            {
                text:"Continue",
                onPress:(newTitle)=>{
                    Alert.prompt("New Content",todo.content,[
                        {
                            text:"Save",
                            onPress:async(newContent)=>{
                                await updateTodoAsync(todo.id,newTitle || todo.title,newContent || todo.content);
                                loadTodos();

                            }
                        }
                    ])
                }
            }
        ],"plain-text",todo.title)

    };

    const handlePreview=(todo:TodoItem)=>{
        Alert.alert(todo.title,todo.content||"(empty)")
    }
    return(
        <SafeAreaView style={styles.container}>
             <View  style={{ flex: 1 }}>
            <View style={styles.topBar}>
                <Button title="Add" onPress={handleAdd}/>
                <Button title="Reset UI" onPress={handleResetUI}/>
            </View>
            <View   style={StyleSheet.absoluteFill}>
                
            {todos.map((todo)=>(
                <DraggableTodo
                key={todo.id}
                todo={todo}
                onPositionChange={async(x,y)=>{
                    await updateTodoPositionAsync(todo.id,x,y);
                }}
                onDelete={()=>handleDelete(todo.id)}
                onEdit={()=>handleEdit(todo)}
                onPreview={()=>handlePreview(todo)}/>
            ))}
        

            </View>

        </View>

        </SafeAreaView>
       
    )
}

// function DraggableTodo({
//     todo,
//     onPositionChange,
//     onDelete,
//     onEdit,
//     onPreview
// }:{
//     todo:TodoItem;
//     onPositionChange:(x:number,y:number)=>void;
//     onDelete:()=>void;
//     onEdit:()=>void;
//     onPreview:()=>void;

// }){
//     const [position,setPosition]=useState({x:todo.x,y:todo.y});
//     const initialPosition=React.useRef({x:todo.x,y:todo.y})

//     const panResponder=PanResponder.create({
//         onMoveShouldSetPanResponder:()=>true,
//         onPanResponderMove:(_,gesture)=>{
//             const newX=todo.x + gesture.dx;
//             const newY=todo.y + gesture.dy;
//             setPosition({x:newX,y:newY});
//         },
//         onPanResponderRelease:(_,gesture)=>{
//             const finalX=todo.x + gesture.dx;
//             const finalY=todo.y + gesture.dy;
//             onPositionChange(finalX,finalY);
//         }

//     });
//     return(
//       <View
//       {...panResponder.panHandlers}
//       style={[styles.todoItem, { top: position.y, left: position.x }]}
//     >
//             <TouchableOpacity onPress={onEdit} onLongPress={onPreview} style={{flex:1}}>
//                 <Text style={styles.title}>{todo.title}</Text>
//             </TouchableOpacity>
//             <TouchableOpacity onPress={onDelete}>
//                 <Text style={styles.delete}>🗑️</Text>
//             </TouchableOpacity>

//         </View>
//     )
// }
function DraggableTodo({
  todo,
  onPositionChange,
  onDelete,
  onEdit,
  onPreview
}: {
  todo: TodoItem;
  onPositionChange: (x: number, y: number) => void;
  onDelete: () => void;
  onEdit: () => void;
  onPreview: () => void;
}) {
  const [position, setPosition] = useState({ x: todo.x, y: todo.y });
  const initialPosition = React.useRef({ x: todo.x, y: todo.y });

  const panResponder = PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onMoveShouldSetPanResponder: () => true,
    onPanResponderGrant: () => {
      // Drag başladıqda başlanğıc nöqtəni yadda saxla
      initialPosition.current = position;
    },
    onPanResponderMove: (_, gesture) => {
      const newX = initialPosition.current.x + gesture.dx;
      const newY = initialPosition.current.y + gesture.dy;
      setPosition({ x: newX, y: newY });
    },
    onPanResponderRelease: (_, gesture) => {
      const finalX = initialPosition.current.x + gesture.dx;
      const finalY = initialPosition.current.y + gesture.dy;
      setPosition({ x: finalX, y: finalY }); // Əmin ol ki, son vəziyyət set olunur
      onPositionChange(finalX, finalY);
    }
  });

  return (
    <View
      {...panResponder.panHandlers}
      style={[styles.todoItem, { top: position.y, left: position.x }]}
    >
      <TouchableOpacity onPress={onEdit} onLongPress={onPreview} style={{ flex: 1 }}>
        <Text style={styles.title}>{todo.title}</Text>
      </TouchableOpacity>
      <TouchableOpacity onPress={onDelete}>
        <Text style={styles.delete}>🗑️</Text>
      </TouchableOpacity>
    </View>
  );
}


const styles = StyleSheet.create({
  container: { flex: 1,overflow: 'visible' },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    margin: 10
  },
  todoItem: {
    position: 'absolute',
    backgroundColor: '#ccc',
    padding: 10,
    borderRadius: 10,
    minWidth: 200,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    elevation: 4,
      zIndex: 999,
  },
  title: { fontSize: 16, flex: 1 },
  delete: { fontSize: 18, color: 'red' }
});