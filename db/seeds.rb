# frozen_string_literal: true

# db/seeds.rb
puts "🌱 Seeding database..."

# Clear existing data (optional - comment out if you want to preserve data)
puts "🧹 Cleaning database..."
FieldUpdate.delete_all
FieldAssignment.delete_all
Field.delete_all
User.delete_all

puts "📝 Creating users..."

# Create Admin
admin = User.create!(
  name: "Farm Coordinator",
  email: "admin@smartseason.com",
  password: "password123",
  password_confirmation: "password123",
  role: :admin,
  jti: SecureRandom.uuid
)
puts "  ✓ Admin: #{admin.email}"

# Create Agents
agents_data = [
  { name: "Alice Johnson", email: "alice@smartseason.com" },
  { name: "Bob Smith", email: "bob@smartseason.com" },
  { name: "Carol Davis", email: "carol@smartseason.com" }
]

agents = agents_data.map do |attrs|
  User.create!(
    name: attrs[:name],
    email: attrs[:email],
    password: "password123",
    password_confirmation: "password123",
    role: :agent,
    jti: SecureRandom.uuid
  )
end
agents.each { |agent| puts "  ✓ Agent: #{agent.email}" }

puts "\n🌾 Creating fields..."

# Create fields
fields = []
fields << Field.create!(
  name: "North Field",
  crop_type: "Corn",
  planting_date: 20.days.ago.to_date,
  current_stage: :planted,
  admin: admin
)

fields << Field.create!(
  name: "South Pasture",
  crop_type: "Wheat",
  planting_date: 45.days.ago.to_date,
  current_stage: :planted,
  admin: admin
)

fields << Field.create!(
  name: "East Terrace",
  crop_type: "Soybeans",
  planting_date: 10.days.ago.to_date,
  current_stage: :planted,
  admin: admin
)

fields << Field.create!(
  name: "West Ridge",
  crop_type: "Corn",
  planting_date: 60.days.ago.to_date,
  current_stage: :planted,
  admin: admin
)

fields << Field.create!(
  name: "River Bottom",
  crop_type: "Rice",
  planting_date: 5.days.ago.to_date,
  current_stage: :planted,
  admin: admin
)

fields << Field.create!(
  name: "Green Valley",
  crop_type: "Barley",
  planting_date: 75.days.ago.to_date,
  current_stage: :planted,
  admin: admin
)

fields << Field.create!(
  name: "Hill Crest",
  crop_type: "Soybeans",
  planting_date: 35.days.ago.to_date,
  current_stage: :planted,
  admin: admin
)

fields.each { |field| puts "  ✓ Field: #{field.name} (#{field.crop_type})" }

puts "\n👥 Assigning agents to fields..."

# Assign agents
assignments = {
  fields[0] => [agents[0], agents[1]], # North Field: Alice & Bob
  fields[1] => [agents[2]], # South Pasture: Carol
  fields[2] => [agents[0]], # East Terrace: Alice
  fields[3] => [agents[1], agents[2]], # West Ridge: Bob & Carol
  fields[4] => [agents[0], agents[2]], # River Bottom: Alice & Carol
  fields[5] => [agents[0], agents[1], agents[2]], # Green Valley: All
  fields[6] => [agents[1]] # Hill Crest: Bob
}

assignments.each do |field, agent_list|
  agent_list.each do |agent|
    FieldAssignment.create!(field: field, user: agent)
    puts "  ✓ #{agent.name} → #{field.name}"
  end
end

puts "\n📋 Creating field updates and progressing field stages..."

# Helper method to create an update and advance the field stage
def create_update(field, user, stage, notes, created_at)
  FieldUpdate.create!(
    field: field,
    user: user,
    stage: stage,
    notes: notes,
    created_at: created_at,
    updated_at: created_at
  )
end

# North Field - Active with recent updates (growing)
create_update(
  fields[0], agents[0], :planted,
  "Initial planting completed. Soil moisture levels optimal. Used hybrid seeds.",
  20.days.ago)
create_update(
  fields[0], agents[0], :growing,
  "First sprouts visible. Germination rate excellent (~95%). No pest activity detected.",
  10.days.ago)
create_update(
  fields[0], agents[1], :growing,
  "Plants reaching 30cm height. Applied first round of fertilizer. Minor weed presence on east edge.",
  2.days.ago)
puts "  ✓ North Field: planted → growing"

# South Pasture - Ready for harvest
create_update(
  fields[1], agents[2], :planted,
  "Planting done. Wheat variety: Spring Red. Soil prepared with compost.",
  45.days.ago)
create_update(
  fields[1], agents[2], :growing,
  "Strong growth phase. Applied nitrogen fertilizer. Irrigation system working well.",
  25.days.ago)
create_update(
  fields[1], agents[2], :ready,
  "Crop fully matured. Golden color, ready for harvest. Moisture content at 14%.",
  3.days.ago)
puts "  ✓ South Pasture: planted → growing → ready"

# East Terrace - Recently planted
create_update(
  fields[2], agents[0], :planted,
  "Soybeans planted in well-drained soil. Row spacing: 30cm. Inoculated seeds.",
  10.days.ago)
puts "  ✓ East Terrace: planted"

# West Ridge - AT RISK (no recent updates)
create_update(
  fields[3], agents[1], :planted,
  "Corn planted. Used drought-resistant variety due to forecast. Deep planting at 5cm.",
  60.days.ago)
create_update(
  fields[3], agents[1], :growing,
  "Growth progressing but slower than expected. Some yellowing on lower leaves. Soil test recommended.",
  30.days.ago)
puts "  ✓ West Ridge: planted → growing (last update 30 days ago - AT RISK)"

# River Bottom - Recently planted
create_update(
  fields[4], agents[0], :planted,
  "Rice paddies established. Water level at 10cm. Transplanted seedlings.",
  5.days.ago)
puts "  ✓ River Bottom: planted"

# Green Valley - Completed (harvested)
create_update(
  fields[5], agents[0], :planted,
  "Barley planted in loamy soil. Winter variety. Good organic matter content.",
  75.days.ago)
create_update(
  fields[5], agents[1], :growing,
  "Excellent growth. Height uniform across field. No lodging issues.",
  45.days.ago)
create_update(
  fields[5], agents[2], :ready,
  "Heads fully developed. Sampling shows good grain fill. Ready for harvest.",
  15.days.ago)
create_update(
  fields[5], agents[0], :harvested,
  "Harvest completed successfully. Estimated yield: 6.2 tons/hectare. Quality: Grade A. Stored in Silo 3.",
  7.days.ago)
puts "  ✓ Green Valley: planted → growing → ready → harvested (COMPLETED)"

# Hill Crest - Active with recent updates
create_update(
  fields[6], agents[1], :planted,
  "Soybeans planted. Double-crop after winter wheat. No-till method used.",
  35.days.ago)
create_update(
  fields[6], agents[1], :growing,
  "Canopy developing well. Monitored for soybean aphids - none detected. Beneficial insects present.",
  5.days.ago)
puts "  ✓ Hill Crest: planted → growing"

puts "\n📊 Seed Summary:"
puts "  Users: #{User.count}"
puts "  Admins: #{User.role_admin.count}"
puts "  Agents: #{User.role_agent.count}"
puts "  Fields: #{Field.count}"
puts "  Assignments: #{FieldAssignment.count}"
puts "  Updates: #{FieldUpdate.count}"

puts "\n📈 Field Status Breakdown:"
Field.all.each do |field|
  puts "  #{field.name}: #{field.current_stage} (#{field.computed_status})"
end

puts "\n🔑 Demo Credentials:"
puts "  Admin: admin@smartseason.com / password123"
puts "  Agent: alice@smartseason.com / password123"
puts "  Agent: bob@smartseason.com / password123"
puts "  Agent: carol@smartseason.com / password123"

puts "\n✅ Seeding completed!"
