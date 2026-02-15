"""
PhysForm Building Modeler Extension for NVIDIA Isaac Sim
Interactive wall builder with physics-labeled materials
"""

import omni.ext
import omni.ui as ui
import omni.usd
from pxr import Usd, UsdGeom, Sdf, Gf
import math

# =============================================================================
# PHYSICS-LABELED MATERIALS (from ASHRAE, ITU-R, ASTM standards)
# =============================================================================

MATERIALS = {
    "concrete": {
        "name": "Concrete",
        "color": (0.6, 0.6, 0.6),
        "rf_permittivity": 5.31,
        "rf_conductivity": 0.0326,
        "rf_penetration_loss_db": 45.0,
        "thermal_conductivity": 1.7,
        "thermal_r_value": 0.08,
        "acoustic_absorption_nrc": 0.02,
        "density": 2300.0,
        "friction_static": 0.65,
        "friction_dynamic": 0.55,
    },
    "drywall": {
        "name": "Drywall (Gypsum)",
        "color": (0.95, 0.95, 0.92),
        "rf_permittivity": 2.94,
        "rf_conductivity": 0.0116,
        "rf_penetration_loss_db": 3.0,
        "thermal_conductivity": 0.16,
        "thermal_r_value": 0.56,
        "acoustic_absorption_nrc": 0.05,
        "density": 800.0,
        "friction_static": 0.5,
        "friction_dynamic": 0.4,
    },
    "glass": {
        "name": "Glass (Double Pane)",
        "color": (0.7, 0.85, 0.95),
        "rf_permittivity": 6.27,
        "rf_conductivity": 0.0,
        "rf_penetration_loss_db": 8.0,
        "thermal_conductivity": 0.96,
        "thermal_r_value": 0.35,
        "acoustic_absorption_nrc": 0.04,
        "density": 2500.0,
        "friction_static": 0.2,
        "friction_dynamic": 0.15,
    },
    "brick": {
        "name": "Brick",
        "color": (0.72, 0.35, 0.25),
        "rf_permittivity": 3.75,
        "rf_conductivity": 0.038,
        "rf_penetration_loss_db": 28.0,
        "thermal_conductivity": 0.72,
        "thermal_r_value": 0.14,
        "acoustic_absorption_nrc": 0.03,
        "density": 1900.0,
        "friction_static": 0.6,
        "friction_dynamic": 0.5,
    },
    "steel": {
        "name": "Steel Panel",
        "color": (0.5, 0.5, 0.55),
        "rf_permittivity": 1.0,
        "rf_conductivity": 1.0e7,
        "rf_penetration_loss_db": 52.0,
        "thermal_conductivity": 50.0,
        "thermal_r_value": 0.001,
        "acoustic_absorption_nrc": 0.1,
        "density": 7850.0,
        "friction_static": 0.4,
        "friction_dynamic": 0.3,
    },
    "wood_stud": {
        "name": "Wood Stud Wall",
        "color": (0.85, 0.7, 0.5),
        "rf_permittivity": 1.99,
        "rf_conductivity": 0.012,
        "rf_penetration_loss_db": 5.0,
        "thermal_conductivity": 0.12,
        "thermal_r_value": 0.94,
        "acoustic_absorption_nrc": 0.1,
        "density": 500.0,
        "friction_static": 0.55,
        "friction_dynamic": 0.45,
    },
    "cmu": {
        "name": "CMU (Concrete Block)",
        "color": (0.7, 0.7, 0.68),
        "rf_permittivity": 4.5,
        "rf_conductivity": 0.025,
        "rf_penetration_loss_db": 35.0,
        "thermal_conductivity": 1.1,
        "thermal_r_value": 0.19,
        "acoustic_absorption_nrc": 0.35,
        "density": 1900.0,
        "friction_static": 0.6,
        "friction_dynamic": 0.5,
    },
    "insulated_metal": {
        "name": "Insulated Metal Panel",
        "color": (0.45, 0.48, 0.52),
        "rf_permittivity": 2.0,
        "rf_conductivity": 0.001,
        "rf_penetration_loss_db": 48.0,
        "thermal_conductivity": 0.023,
        "thermal_r_value": 6.0,
        "acoustic_absorption_nrc": 0.15,
        "density": 50.0,
        "friction_static": 0.35,
        "friction_dynamic": 0.25,
    },
}

# Color palette for wall visualization
PHYSICS_COLORS = {
    "rf": (0.23, 0.51, 0.96),      # Blue
    "thermal": (0.97, 0.45, 0.09),  # Orange
    "acoustic": (0.66, 0.33, 0.97), # Purple
}


class Wall:
    """Represents a wall segment in the building"""
    def __init__(self, start_x, start_z, end_x, end_z, material="drywall", height=3.0, thickness=0.15):
        self.start_x = start_x
        self.start_z = start_z
        self.end_x = end_x
        self.end_z = end_z
        self.material = material
        self.height = height
        self.thickness = thickness
        self.id = id(self)
    
    @property
    def length(self):
        return math.sqrt((self.end_x - self.start_x)**2 + (self.end_z - self.start_z)**2)
    
    @property
    def center(self):
        return ((self.start_x + self.end_x) / 2, (self.start_z + self.end_z) / 2)
    
    @property
    def angle(self):
        return math.atan2(self.end_z - self.start_z, self.end_x - self.start_x)


class BuildingDocument:
    """Document model containing all walls"""
    def __init__(self):
        self.walls = []
        self.selected_wall = None
    
    def add_wall(self, wall):
        self.walls.append(wall)
    
    def remove_wall(self, wall):
        if wall in self.walls:
            self.walls.remove(wall)
    
    def clear(self):
        self.walls = []
        self.selected_wall = None


class CanvasWidget:
    """2D canvas for drawing walls"""
    
    def __init__(self, on_wall_added=None, on_wall_selected=None):
        self.on_wall_added = on_wall_added
        self.on_wall_selected = on_wall_selected
        self.walls = []
        self.drawing = False
        self.start_point = None
        self.current_material = "drywall"
        self.show_physics = True
        self.physics_channel = "rf"
        self.scale = 20  # pixels per meter
        self.offset_x = 200
        self.offset_z = 200
        self.canvas = None
        self._temp_line = None
    
    def set_walls(self, walls):
        self.walls = walls
        self._redraw()
    
    def _world_to_screen(self, wx, wz):
        return (wx * self.scale + self.offset_x, wz * self.scale + self.offset_z)
    
    def _screen_to_world(self, sx, sz):
        return ((sx - self.offset_x) / self.scale, (sz - self.offset_z) / self.scale)
    
    def _redraw(self):
        if self.canvas is None:
            return
        
        # Clear and redraw
        self.canvas.clear()
        
        with self.canvas:
            # Background
            ui.Rectangle(style={"background_color": ui.color(0.08, 0.08, 0.1)})
            
            # Grid
            for i in range(-20, 21):
                x = i * self.scale + self.offset_x
                ui.Line(x, 0, x, 400, style={"color": ui.color(0.15, 0.15, 0.2), "border_width": 1})
            for i in range(-20, 21):
                z = i * self.scale + self.offset_z
                ui.Line(0, z, 400, z, style={"color": ui.color(0.15, 0.15, 0.2), "border_width": 1})
            
            # Axis
            ui.Line(self.offset_x, 0, self.offset_x, 400, style={"color": ui.color(0.3, 0.3, 0.4), "border_width": 2})
            ui.Line(0, self.offset_z, 400, self.offset_z, style={"color": ui.color(0.3, 0.3, 0.4), "border_width": 2})
            
            # Draw walls
            for wall in self.walls:
                self._draw_wall(wall)
    
    def _draw_wall(self, wall):
        mat = MATERIALS.get(wall.material, MATERIALS["drywall"])
        sx1, sz1 = self._world_to_screen(wall.start_x, wall.start_z)
        sx2, sz2 = self._world_to_screen(wall.end_x, wall.end_z)
        
        # Wall base color
        color = mat["color"]
        
        # Physics overlay
        if self.show_physics:
            if self.physics_channel == "rf":
                intensity = min(1.0, mat["rf_penetration_loss_db"] / 52.0)
                phy_color = PHYSICS_COLORS["rf"]
            elif self.physics_channel == "thermal":
                intensity = min(1.0, mat["thermal_conductivity"] / 2.0)
                phy_color = PHYSICS_COLORS["thermal"]
            else:  # acoustic
                intensity = mat["acoustic_absorption_nrc"]
                phy_color = PHYSICS_COLORS["acoustic"]
            
            color = (
                color[0] * (1 - intensity * 0.7) + phy_color[0] * intensity * 0.7,
                color[1] * (1 - intensity * 0.7) + phy_color[1] * intensity * 0.7,
                color[2] * (1 - intensity * 0.7) + phy_color[2] * intensity * 0.7,
            )
        
        # Draw wall line
        thickness = max(4, wall.thickness * self.scale)
        ui.Line(sx1, sz1, sx2, sz2, style={
            "color": ui.color(*color),
            "border_width": thickness
        })
        
        # End caps
        ui.Circle(sx1, sz1, thickness/2, style={"background_color": ui.color(*color)})
        ui.Circle(sx2, sz2, thickness/2, style={"background_color": ui.color(*color)})
    
    def build(self):
        with ui.ZStack(height=400):
            self.canvas = ui.CanvasFrame(draggable=False)
            
            # Interaction layer
            with ui.Frame():
                self._interaction = ui.Rectangle(
                    style={"background_color": ui.color(0, 0, 0, 0)},
                    mouse_pressed_fn=self._on_mouse_pressed,
                    mouse_released_fn=self._on_mouse_released,
                    mouse_moved_fn=self._on_mouse_moved,
                )
        
        self._redraw()
        return self
    
    def _on_mouse_pressed(self, x, y, button, modifier):
        if button == 0:  # Left click
            self.drawing = True
            self.start_point = self._screen_to_world(x, y)
    
    def _on_mouse_released(self, x, y, button, modifier):
        if button == 0 and self.drawing:
            self.drawing = False
            end_point = self._screen_to_world(x, y)
            
            if self.start_point:
                dx = end_point[0] - self.start_point[0]
                dz = end_point[1] - self.start_point[1]
                length = math.sqrt(dx*dx + dz*dz)
                
                if length > 0.5:  # Minimum wall length 0.5m
                    wall = Wall(
                        self.start_point[0], self.start_point[1],
                        end_point[0], end_point[1],
                        material=self.current_material
                    )
                    if self.on_wall_added:
                        self.on_wall_added(wall)
            
            self.start_point = None
            self._redraw()
    
    def _on_mouse_moved(self, x, y, modifier, pressed):
        if self.drawing and self.start_point:
            # Preview line would go here (requires more complex handling)
            pass


class PhysFormModelerExtension(omni.ext.IExt):
    """PhysForm Building Modeler Extension"""
    
    WINDOW_NAME = "PhysForm Building Modeler"
    
    def on_startup(self, ext_id):
        print(f"[PhysForm] Building Modeler starting up: {ext_id}")
        
        self.document = BuildingDocument()
        self.current_material = "drywall"
        self._window = None
        
        # Create window
        self._window = ui.Window(
            self.WINDOW_NAME,
            width=800,
            height=700,
            visible=True,
        )
        
        self._build_ui()
    
    def on_shutdown(self):
        print("[PhysForm] Building Modeler shutting down")
        if self._window:
            self._window.destroy()
            self._window = None
    
    def _build_ui(self):
        with self._window.frame:
            with ui.VStack(spacing=8):
                # Header
                with ui.HStack(height=40):
                    ui.Label("PhysForm Building Modeler", 
                             style={"font_size": 20, "color": ui.color(0.46, 0.72, 0.0)})
                    ui.Spacer()
                    ui.Label("Physics-Labeled Geometry for Robot Simulation",
                             style={"font_size": 12, "color": ui.color(0.6, 0.6, 0.6)})
                
                ui.Line(style={"color": ui.color(0.3, 0.3, 0.3)})
                
                with ui.HStack(spacing=12):
                    # Left: Canvas
                    with ui.VStack(width=450):
                        ui.Label("Canvas (click and drag to draw walls)", 
                                 style={"font_size": 14})
                        
                        self.canvas_widget = CanvasWidget(
                            on_wall_added=self._on_wall_added,
                            on_wall_selected=self._on_wall_selected,
                        )
                        self.canvas_widget.build()
                        
                        # Canvas controls
                        with ui.HStack(height=30, spacing=8):
                            ui.Button("Clear All", clicked_fn=self._clear_all, width=80)
                            ui.Button("Undo", clicked_fn=self._undo, width=60)
                            ui.Spacer()
                            ui.Label("Grid: 1m", style={"font_size": 11, "color": ui.color(0.5, 0.5, 0.5)})
                    
                    # Right: Properties
                    with ui.VStack(width=320):
                        # Material selector
                        ui.Label("Wall Material", style={"font_size": 14, "margin_top": 4})
                        
                        self._material_combo = ui.ComboBox(0)
                        for i, (key, mat) in enumerate(MATERIALS.items()):
                            self._material_combo.model.append_child_item(
                                None, ui.SimpleStringModel(mat["name"])
                            )
                        self._material_combo.model.add_item_changed_fn(self._on_material_changed)
                        
                        ui.Spacer(height=12)
                        
                        # Physics properties
                        ui.Label("Physics Properties", style={"font_size": 14})
                        ui.Line(style={"color": ui.color(0.25, 0.25, 0.3)})
                        
                        self._props_frame = ui.VStack(spacing=4)
                        self._update_properties_display()
                        
                        ui.Spacer(height=12)
                        
                        # Physics visualization toggle
                        ui.Label("Visualization", style={"font_size": 14})
                        with ui.HStack(height=24):
                            self._physics_toggle = ui.CheckBox(width=20)
                            self._physics_toggle.model.set_value(True)
                            self._physics_toggle.model.add_value_changed_fn(self._on_physics_toggle)
                            ui.Label("Show Physics Overlay")
                        
                        with ui.HStack(height=24, spacing=8):
                            ui.Label("Channel:", width=60)
                            self._channel_combo = ui.ComboBox(0)
                            for ch in ["RF Signal", "Thermal", "Acoustic"]:
                                self._channel_combo.model.append_child_item(None, ui.SimpleStringModel(ch))
                            self._channel_combo.model.add_item_changed_fn(self._on_channel_changed)
                        
                        ui.Spacer(height=20)
                        
                        # Export
                        ui.Label("Export", style={"font_size": 14})
                        ui.Button("Export to USD with Physics", 
                                  clicked_fn=self._export_usd,
                                  height=36,
                                  style={"background_color": ui.color(0.2, 0.5, 0.1)})
                        
                        ui.Spacer(height=8)
                        
                        # Stats
                        with ui.HStack():
                            ui.Label("Walls:", width=60)
                            self._wall_count_label = ui.Label("0")
                        
                        ui.Spacer()
                        
                        # Standards badge
                        with ui.Frame(height=50):
                            with ui.VStack():
                                ui.Spacer()
                                ui.Label("Standards: ASHRAE 90.1 | ITU-R P.2040 | ASTM E413",
                                         style={"font_size": 10, "color": ui.color(0.4, 0.4, 0.4)},
                                         alignment=ui.Alignment.CENTER)
    
    def _on_wall_added(self, wall):
        self.document.add_wall(wall)
        self.canvas_widget.set_walls(self.document.walls)
        self._wall_count_label.text = str(len(self.document.walls))
    
    def _on_wall_selected(self, wall):
        self.document.selected_wall = wall
        # Could update properties panel for selected wall
    
    def _on_material_changed(self, model, item):
        idx = model.get_item_value_model().get_value_as_int()
        material_keys = list(MATERIALS.keys())
        if 0 <= idx < len(material_keys):
            self.current_material = material_keys[idx]
            self.canvas_widget.current_material = self.current_material
            self._update_properties_display()
    
    def _on_physics_toggle(self, model):
        self.canvas_widget.show_physics = model.get_value_as_bool()
        self.canvas_widget._redraw()
    
    def _on_channel_changed(self, model, item):
        idx = model.get_item_value_model().get_value_as_int()
        channels = ["rf", "thermal", "acoustic"]
        if 0 <= idx < len(channels):
            self.canvas_widget.physics_channel = channels[idx]
            self.canvas_widget._redraw()
    
    def _update_properties_display(self):
        mat = MATERIALS.get(self.current_material, MATERIALS["drywall"])
        
        self._props_frame.clear()
        with self._props_frame:
            # RF properties
            with ui.CollapsableFrame("RF Properties", collapsed=False):
                with ui.VStack(spacing=2):
                    self._prop_row("Permittivity (εr)", f"{mat['rf_permittivity']:.2f}")
                    self._prop_row("Conductivity (S/m)", f"{mat['rf_conductivity']:.4f}")
                    self._prop_row("Penetration Loss", f"{mat['rf_penetration_loss_db']:.1f} dB")
            
            # Thermal properties
            with ui.CollapsableFrame("Thermal Properties", collapsed=False):
                with ui.VStack(spacing=2):
                    self._prop_row("Conductivity (W/m·K)", f"{mat['thermal_conductivity']:.2f}")
                    self._prop_row("R-Value (m²·K/W)", f"{mat['thermal_r_value']:.2f}")
            
            # Acoustic properties
            with ui.CollapsableFrame("Acoustic Properties", collapsed=False):
                with ui.VStack(spacing=2):
                    self._prop_row("Absorption (NRC)", f"{mat['acoustic_absorption_nrc']:.2f}")
            
            # Physical properties
            with ui.CollapsableFrame("Physical Properties", collapsed=True):
                with ui.VStack(spacing=2):
                    self._prop_row("Density (kg/m³)", f"{mat['density']:.0f}")
                    self._prop_row("Static Friction", f"{mat['friction_static']:.2f}")
                    self._prop_row("Dynamic Friction", f"{mat['friction_dynamic']:.2f}")
    
    def _prop_row(self, label, value):
        with ui.HStack(height=18):
            ui.Label(label, width=140, style={"font_size": 11, "color": ui.color(0.6, 0.6, 0.6)})
            ui.Label(value, style={"font_size": 11, "color": ui.color(0.9, 0.9, 0.9)})
    
    def _clear_all(self):
        self.document.clear()
        self.canvas_widget.set_walls([])
        self._wall_count_label.text = "0"
    
    def _undo(self):
        if self.document.walls:
            self.document.walls.pop()
            self.canvas_widget.set_walls(self.document.walls)
            self._wall_count_label.text = str(len(self.document.walls))
    
    def _export_usd(self):
        """Export building to USD with physics metadata"""
        if not self.document.walls:
            print("[PhysForm] No walls to export")
            return
        
        # Get current stage or create new
        stage = omni.usd.get_context().get_stage()
        if stage is None:
            print("[PhysForm] No USD stage available")
            return
        
        # Create PhysForm scope
        root_path = "/World/PhysForm_Building"
        if stage.GetPrimAtPath(root_path):
            stage.RemovePrim(root_path)
        
        root_prim = stage.DefinePrim(root_path, "Xform")
        
        # Export each wall
        for i, wall in enumerate(self.document.walls):
            wall_path = f"{root_path}/Wall_{i:03d}"
            mat = MATERIALS.get(wall.material, MATERIALS["drywall"])
            
            # Create mesh
            mesh = UsdGeom.Mesh.Define(stage, wall_path)
            
            # Calculate wall geometry
            cx, cz = wall.center
            length = wall.length
            angle = wall.angle
            h = wall.height
            t = wall.thickness
            
            # Create box vertices (8 corners)
            hl = length / 2
            ht = t / 2
            hh = h / 2
            
            # Local coordinates then rotated
            cos_a = math.cos(angle)
            sin_a = math.sin(angle)
            
            def rotate_point(x, z):
                return (x * cos_a - z * sin_a + cx, x * sin_a + z * cos_a + cz)
            
            vertices = []
            for y in [0, h]:
                for local_x, local_z in [(-hl, -ht), (hl, -ht), (hl, ht), (-hl, ht)]:
                    rx, rz = rotate_point(local_x, local_z)
                    vertices.append(Gf.Vec3f(rx, y, rz))
            
            mesh.GetPointsAttr().Set(vertices)
            mesh.GetFaceVertexCountsAttr().Set([4, 4, 4, 4, 4, 4])  # 6 faces
            mesh.GetFaceVertexIndicesAttr().Set([
                0, 1, 2, 3,  # bottom
                4, 7, 6, 5,  # top
                0, 4, 5, 1,  # front
                2, 6, 7, 3,  # back
                0, 3, 7, 4,  # left
                1, 5, 6, 2,  # right
            ])
            
            # Set display color
            mesh.GetDisplayColorAttr().Set([Gf.Vec3f(*mat["color"])])
            
            # Add PhysForm physics metadata
            prim = mesh.GetPrim()
            
            # RF properties
            prim.CreateAttribute("physform:rf_permittivity", Sdf.ValueTypeNames.Float).Set(mat["rf_permittivity"])
            prim.CreateAttribute("physform:rf_conductivity", Sdf.ValueTypeNames.Float).Set(mat["rf_conductivity"])
            prim.CreateAttribute("physform:rf_penetration_loss_db", Sdf.ValueTypeNames.Float).Set(mat["rf_penetration_loss_db"])
            
            # Thermal properties
            prim.CreateAttribute("physform:thermal_conductivity", Sdf.ValueTypeNames.Float).Set(mat["thermal_conductivity"])
            prim.CreateAttribute("physform:thermal_r_value", Sdf.ValueTypeNames.Float).Set(mat["thermal_r_value"])
            
            # Acoustic properties
            prim.CreateAttribute("physform:acoustic_absorption_nrc", Sdf.ValueTypeNames.Float).Set(mat["acoustic_absorption_nrc"])
            
            # Physical properties
            prim.CreateAttribute("physform:density", Sdf.ValueTypeNames.Float).Set(mat["density"])
            prim.CreateAttribute("physform:friction_static", Sdf.ValueTypeNames.Float).Set(mat["friction_static"])
            prim.CreateAttribute("physform:friction_dynamic", Sdf.ValueTypeNames.Float).Set(mat["friction_dynamic"])
            
            # Material name
            prim.CreateAttribute("physform:material", Sdf.ValueTypeNames.String).Set(wall.material)
        
        print(f"[PhysForm] Exported {len(self.document.walls)} walls to {root_path}")
        print(f"[PhysForm] Physics metadata attached (11 channels per wall)")


# Extension entry point
def get_extension():
    return PhysFormModelerExtension()
