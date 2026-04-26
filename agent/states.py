from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional

class File(BaseModel):
    path: str = Field(description="The path to the file to be created or modified")
    purpose: str = Field(description="The  purpose of the file, e.g. 'main application logic', 'pydantic models', 'utility functions'")

class Plan(BaseModel):
    name: str = Field(description="Name for the project or task")
    description:str = Field(description="Oneline description of the task to be accomplished")
    files: List[File] = Field(description="List of files to be created or modified and dependent files on each file")
    features: List[str] = Field(description="List of features to be implemented, e.g. 'authentication implementation', 'database integration', 'api endpoints'")
    dependencies: List[str] = Field(description="List of dependencies that need to be installed or imported, e.g. 'pandas', 'npm', 'pydantic', 'python'")
    techstack: str = Field(description="Tech stack needed for the task and used in application, e.g. 'python', 'fastapi', 'react', 'nodejs', 'postgresql', 'redis', 'docker', 'kubernetes'")
    
class Clarifications(BaseModel):
    clarifications: List[str] = Field(description="List of questions asked to user to clarify the information and understand user's intent and requirements better, e.g. 'What color scheme to use for the application?', 'What is the target audience for the application?', 'What is the error you are getting?', 'Which feature you want to keep?'")

class ImplementationTasks(BaseModel):
    filepath: str = Field(description="The path to the file to be implemented, created or modified")
    task_description: str = Field(description="A detailed description of the task to be performed on the file, e.g. 'implement the authentication', 'add database schema', 'add fallbac functionality', 'add docker file'")

class TaskPlan(BaseModel):
    implementation_tasks: List[ImplementationTasks] = Field(description="A list of steps to be taken to implement the task")
    model_config = ConfigDict(extra="allow")

class CoderState(BaseModel):
    task_plan: TaskPlan = Field(description="The plan for the task to be implemented")
    current_step_idx: int = Field(0, description="The index of the current step in the implementation steps")
    current_file_content: Optional[str] = Field(None, description="The content of the file currently being edited or created")